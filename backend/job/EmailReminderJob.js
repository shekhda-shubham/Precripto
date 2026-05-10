const Order = require('../models/Order');
const Reminder = require('../models/Reminder');
const { sendMail } = require('../utils/SendInvoice');

const startEmailReminderJob = () => {
  // Run every 1 minute (60000 ms)
  setInterval(async () => {
    try {
      const now = new Date();
      const currentHHmm = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
      const todayString = now.toDateString(); 

      // Diagnostic Log - Always log every minute to ensure the job is alive
      console.log(`[EmailReminderJob] Server is now checking for reminders scheduled at: ${currentHHmm}`);

      // 1. ORIGINAL LOGIC: RE-ORDER REMINDERS (Wait until reminderDate is reached)
      const pendingOrders = await Order.find({
        reminderDate: { $lte: now, $ne: null },
        reminderSent: false
      }).populate('user');

      for (const order of pendingOrders) {
          try {
            const receiverEmail = (order.user && order.user.email) || order.email;
            const userName = (order.user && order.user.name) || 'there';
            if (receiverEmail) {
                await sendMail(
                    receiverEmail, 
                    'Time to Re-Order! - Precripto', 
                    `
                    <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: auto; border: 1px solid #edf2f7; border-radius: 20px; overflow: hidden; background-color: #ffffff; box-shadow: 0 10px 30px rgba(0,0,0,0.05);">
                        <div style="background: linear-gradient(135deg, #2EB29B 0%, #00826C 100%); padding: 30px; text-align: center;">
                            <h1 style="color: white; margin: 0; font-size: 28px; font-weight: 800; letter-spacing: -0.02rem;">P+ Precripto</h1>
                            <p style="color: rgba(255,255,255,0.9); margin-top: 10px; font-weight: 500;">Pharmacy at your doorstep</p>
                        </div>
                        <div style="padding: 40px 30px;">
                            <h2 style="color: #1a202c; margin-bottom: 20px; font-size: 22px;">Hello ${userName},</h2>
                            <p style="color: #4a5568; line-height: 1.7; font-size: 16px;">It's time to refill your medicine supplies! Based on your last purchase, we've estimated that your current stock might be running low.</p>
                            
                            <div style="background-color: #f8fafc; border-radius: 15px; padding: 25px; margin: 30px 0; border: 1px dashed #e2e8f0;">
                                <p style="margin: 0; color: #718096; font-size: 14px; text-transform: uppercase; font-weight: 700; letter-spacing: 0.05rem;">Status Alert</p>
                                <h3 style="margin: 5px 0 0 0; color: #2EB29B; font-size: 18px;">Stock Replenishment Needed</h3>
                            </div>

                            <a href="${process.env.ORIGIN}" style="display: block; background-color: #2EB29B; color: white; padding: 18px; text-align: center; border-radius: 12px; text-decoration: none; font-weight: 800; font-size: 16px; margin-top: 20px; box-shadow: 0 10px 25px rgba(46, 178, 155, 0.25);">Place New Order Now</a>
                            
                            <p style="text-align: center; color: #a0aec0; font-size: 14px; margin-top: 30px;">To ensure uninterrupted treatment, we recommend ordering today for express delivery.</p>
                        </div>
                        <div style="background-color: #fcfcfc; padding: 20px; text-align: center; border-top: 1px solid #f1f1f1;">
                            <p style="color: #a0aec0; margin: 0; font-size: 13px;">&copy; 2026 Precripto Pharmacy. All rights reserved.</p>
                        </div>
                    </div>
                    `
                );
                order.reminderSent = true;
                await order.save();
                console.log(`[EmailReminderJob] Sent re-order reminder to ${receiverEmail}`);
            }
          } catch (e) { console.error(e); }
      }

      // 2. NEW LOGIC: DAILY DOSAGE REMINDERS (From profile profile)
      const dailyReminders = await Reminder.find({
        isActive: true,
        time: currentHHmm
      }).populate('user');

      for (const rem of dailyReminders) {
          const wasSentToday = rem.lastSentDate && new Date(rem.lastSentDate).toDateString() === todayString;
          
          if (!wasSentToday) {
            try {
                if (rem.user && rem.user.email) {
                    await sendMail(
                        rem.user.email,
                        `Medication Alert: ${rem.medicineName}`,
                        `
                        <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: auto; border: 1px solid #edf2f7; border-radius: 20px; overflow: hidden; background-color: #ffffff; box-shadow: 0 10px 30px rgba(0,0,0,0.05);">
                            <div style="background: linear-gradient(135deg, #2EB29B 0%, #00826C 100%); padding: 30px; text-align: center;">
                                <h1 style="color: white; margin: 0; font-size: 28px; font-weight: 800; letter-spacing: -0.02rem;">P+ Precripto</h1>
                                <div style="display: inline-block; background-color: rgba(255,255,255,0.2); color: white; padding: 6px 12px; border-radius: 8px; margin-top: 12px; font-size: 14px; font-weight: 600; border: 1px solid rgba(255,255,255,0.3);">
                                    Medication Reminder
                                </div>
                            </div>
                            <div style="padding: 40px 30px;">
                                <h2 style="color: #1a202c; margin-bottom: 20px; font-size: 22px;">Time for your dose, ${rem.user.name}</h2>
                                <p style="color: #4a5568; line-height: 1.7;">Your health is our priority. Please remember to take your scheduled dose of <b>${rem.medicineName}</b>.</p>
                                
                                <div style="background-color: #F8FAF9; border-radius: 15px; padding: 25px; margin: 30px 0; border: 1px solid #E6EFED;">
                                    <table style="width: 100%;">
                                        <tr>
                                            <td style="padding-bottom: 15px;">
                                                <p style="margin: 0; color: #718096; font-size: 13px; font-weight: 700; text-transform: uppercase;">Medicine</p>
                                                <h3 style="margin: 5px 0 0 0; color: #2EB29B; font-size: 18px;">${rem.medicineName}</h3>
                                            </td>
                                        </tr>
                                        <tr>
                                            <td style="padding-bottom: 15px;">
                                                <p style="margin: 0; color: #718096; font-size: 13px; font-weight: 700; text-transform: uppercase;">Dosage</p>
                                                <p style="margin: 5px 0 0 0; color: #1a202c; font-size: 16px; font-weight: 600;">${rem.dosage}</p>
                                            </td>
                                        </tr>
                                        <tr>
                                            <td>
                                                <p style="margin: 0; color: #718096; font-size: 13px; font-weight: 700; text-transform: uppercase;">Scheduled Time</p>
                                                <p style="margin: 5px 0 0 0; color: #1a202c; font-size: 16px; font-weight: 600;">${rem.time}</p>
                                            </td>
                                        </tr>
                                        ${rem.notes ? `
                                        <tr>
                                            <td style="padding-top: 15px; border-top: 1px solid #E6EFED; margin-top: 15px;">
                                                <p style="margin: 0; color: #718096; font-size: 13px; font-weight: 700; text-transform: uppercase;">Important Notes</p>
                                                <p style="margin: 5px 0 0 0; color: #4A5568; font-style: italic; font-size: 15px;">"${rem.notes}"</p>
                                            </td>
                                        </tr>` : ''}
                                    </table>
                                </div>

                                <p style="text-align: center; color: #718096; font-size: 14px; line-height: 1.6;">Stay committed to your recovery. Consistent medication is the key to faster healing.</p>
                            </div>
                            <div style="background-color: #fcfcfc; padding: 25px; text-align: center; border-top: 1px solid #f1f1f1;">
                                <p style="color: #a0aec0; margin-bottom: 10px; font-size: 12px; letter-spacing: 0.05rem; text-transform: uppercase; font-weight: 700;">Sent securely by Precripto Pharmacy</p>
                                <p style="color: #cbd5e0; margin: 0; font-size: 11px;">Consult a doctor for changes in symptoms or side effects.</p>
                            </div>
                        </div>
                        `
                    );
                    
                    rem.lastSentDate = now;
                    await rem.save();
                    console.log(`[EmailReminderJob] Sent daily dosage reminder for ${rem.medicineName} to ${rem.user.email}`);
                }
            } catch (e) {
                console.error(`[EmailReminderJob] Error sending daily reminder for ID ${rem._id}:`, e);
            }
          }
      }

    } catch (error) {
      console.error('[EmailReminderJob] Error in reminder job loop:', error);
    }
  }, 60000); // 1 minute interval
};

module.exports = { startEmailReminderJob };
