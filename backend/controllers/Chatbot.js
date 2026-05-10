const axios = require('axios');
const Product = require("../models/Product");

// Robust Gemini API Caller using Axios for better connection management
const callGeminiRest = async (prompt, apiKey) => {
    // List of model aliases to try for maximum compatibility across regions/keys
    // Trying v1 (stable) first, then v1beta (experimental)
    const versions = ['v1', 'v1beta'];
    const models = ['gemini-1.5-flash', 'gemini-1.5-flash-latest', 'gemini-1.5-pro', 'gemini-pro'];
    
    for (const version of versions) {
        for (const model of models) {
            try {
                const response = await axios.post(
                    `https://generativelanguage.googleapis.com/${version}/models/${model}:generateContent?key=${apiKey}`,
                    {
                        contents: [{ parts: [{ text: prompt }] }]
                    },
                    {
                        timeout: 30000, 
                        headers: { 'Content-Type': 'application/json' }
                    }
                );

                if (response.data && response.data.candidates && response.data.candidates[0].content.parts[0].text) {
                    console.log(`✅ AI success with ${version}/${model}`);
                    return response.data.candidates[0].content.parts[0].text;
                }
            } catch (innerError) {
                // Silent fail to next model/version
                continue;
            }
        }
    }
    
    throw new Error("Gemini AI is currently restricted or unavailable for your API key/region.");
};

const findRelatedProducts = (text, inventory) => {
    const lowercaseText = text.toLowerCase();
    return inventory.filter(product => {
        const title = (product.title || "").toLowerCase();
        return lowercaseText.includes(title) || title.split(' ').some(word => word.length > 3 && lowercaseText.includes(word));
    }).slice(0, 3);
};

exports.testModels = async (req, res) => {
    try {
        const apiKey = process.env.GEMINI_API_KEY;
        const response = await axios.get(`https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`);
        return res.status(200).json(response.data);
    } catch (e) {
        console.error("Test Models Failed:", e.message);
        res.status(500).json({ error: e.message, details: e.response?.data });
    }
};

exports.chat = async (req, res) => {
    try {
        const { message, history } = req.body;
        if (!process.env.GEMINI_API_KEY) return res.status(500).json({ message: "Gemini API key is not configured." });

        // 1. FAST CONTEXT FILTERING: Search for products relevant to keywords in the user's message
        // Extract top 3 longest words as search keys to ensure database speed
        const keys = message.split(/[^a-zA-Z0-9]/).filter(w => w.length > 3).slice(0, 3);
        
        let products = [];
        try {
            if (keys.length > 0) {
                // Highly efficient combined field search, limited to 10 for maximum AI speed
                products = await Product.find({ 
                    isDeleted: false,
                    $or: keys.map(k => ({
                        $or: [
                            { title: { $regex: k, $options: 'i' } },
                            { symptoms: { $regex: k, $options: 'i' } }
                        ]
                    }))
                })
                .select('title price symptoms thumbnail isPrescriptionRequired')
                .limit(10) // Reduced from 15 to 10 for even faster AI response
                .lean();
            }

            // Fallback to top 5 products if no specific match
            if (products.length === 0) {
                products = await Product.find({ isDeleted: false }).limit(5).lean();
            }
        } catch (dbErr) {
            console.error("Context filtering failed:", dbErr.message);
        }
        
        const context = products.length > 0 
            ? JSON.stringify(products.map(p => ({ 
                title: p.title, 
                treats: p.symptoms, 
                needsPrescription: p.isPrescriptionRequired 
            })), null, 2)
            : "No specific matches in catalog.";

        // 2. Build history (last 5 for speed)
        const formattedHistory = (history || []).slice(-5).map(m => `${m.sender === 'user' ? 'U' : 'A'}: ${m.text}`).join('\n');

        const prompt = `Assistant for Precripto. Catalog: ${context}
Hist: ${formattedHistory}
Query: ${message}

Rules:
1. Short (max 2 sentences).
2. Recommend match from Catalog only. Mention 'needsPrescription' and note that prices are **per pack**.
3. If asked about becoming a seller/partner: Tell them to visit their **Profile** and use the **'Seller Account'** section to upload documents.
4. Use Markdown. Direct & professional.
Safety: "Consult a professional for serious issues."`;


        // 3. AI Execution with Intelligent Fallback
        try {
            const aiResponse = await callGeminiRest(prompt, process.env.GEMINI_API_KEY);
            return res.status(200).json({ 
                message: aiResponse.trim(),
                products: findRelatedProducts(aiResponse, products)
            });
        } catch (aiError) {
            console.error("Gemini AI Unavailable, triggering smart fallback:", aiError.message);
            
            // Generate a professional catalog-based response
            let fallbackMsg = "I'm currently identifying the best medicines for you from our catalog. ";
            
            // Check if they are asking about selling
            if (message.toLowerCase().includes("seller") || message.toLowerCase().includes("partner") || message.toLowerCase().includes("sell")) {
                fallbackMsg = "To become a seller, please visit your **Profile** and use the **'Seller Account'** section to upload your license and identity proof. ";
            } else if (products.length > 0) {
                const matches = products.map(p => p.title).join(", ");
                fallbackMsg += `Based on your request, I recommend checking out **${matches}**, which are highly effective for your symptoms. `;
            } else {
                fallbackMsg += "Please search our medicine catalog for direct results. ";
            }
            fallbackMsg += "Consult a medical professional for serious concerns.";

            return res.status(200).json({ 
                message: fallbackMsg,
                products: products.slice(0, 3) // Return the best database matches as cards
            });
        }
    } catch (e) {
        console.error("Chatbot Controller error:", e);
        res.status(500).json({ message: "Internal server error." });
    }
};
