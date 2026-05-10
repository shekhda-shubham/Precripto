# Precripto Entity Relationship Diagram

This document contains the ER diagram for the Precripto project, showing the relationships between different database models.

```mermaid
erDiagram
    USER ||--o{ ADDRESS : "has"
    USER ||--o{ ORDER : "places"
    USER ||--o{ CART : "manages"
    USER ||--o{ WISHLIST : "has"
    USER ||--o{ PRODUCT : "sells (SELLER role)"
    USER ||--o{ REVIEW : "writes"
    USER ||--o{ REMINDER : "sets"

    PRODUCT }o--|| CATEGORY : "belongs to"
    PRODUCT }o--|| BRAND : "is of"
    PRODUCT ||--o{ CART : "in"
    PRODUCT ||--o{ WISHLIST : "in"
    PRODUCT ||--o{ REVIEW : "has"
    PRODUCT ||--o{ ORDER_ITEM : "included in"

    ORDER ||--o{ ORDER_ITEM : "contains"

    USER {
        string name
        string email
        string password
        string role
        string sellerStatus
        string[] sellerDocuments
        string manufacturerName
        boolean isAdmin
        boolean isVerified
        string profilePic
        string otp
        date otpExpiresAt
        string resetToken
        date resetTokenExpiresAt
    }

    ADDRESS {
        ObjectId user
        string street
        string city
        string state
        string phoneNumber
        string postalCode
        string country
        string type
    }

    PRODUCT {
        string title
        string description
        number price
        number discountPercentage
        ObjectId category
        ObjectId brand
        number stockQuantity
        string thumbnail
        string[] images
        string symptoms
        boolean isPrescriptionRequired
        boolean isDeleted
        ObjectId sellerId
        boolean isChronic
        string packSize
        number refillIntervalDays
    }

    CATEGORY {
        string name
    }

    BRAND {
        string name
    }

    CART {
        ObjectId user
        ObjectId product
        number quantity
    }

    ORDER {
        ObjectId user
        itemSchema[] item
        address_mixed address
        string email
        string status
        string paymentMode
        number total
        boolean isEmergencyDelivery
        date reminderDate
        string prescriptionImage
        string prescriptionStatus
        boolean reminderSent
        string paymentStatus
        string paymentId
        object deliveryLocation
        string estimatedDeliveryTime
        date createdAt
    }

    ORDER_ITEM {
        ObjectId product
        number quantity
        number price
    }

    REMINDER {
        ObjectId user
        string medicineName
        string dosage
        string time
        string notes
        boolean isActive
        date lastSentDate
    }

    REVIEW {
        ObjectId user
        ObjectId product
        number rating
        string comment
        date createdAt
    }

    WISHLIST {
        ObjectId user
        ObjectId product
        string note
    }
```
