
export default async function handler(req, res) {
    if (req.method !== "POST") {
        return res.status(405).json({
            success: false,
            error: "Method not allowed"
        });
    }

    try {
        const {
            customerName,
            email,
            phone,
            property,
            description
        } = req.body || {};

        if (!customerName || !email || !phone || !property) {
            return res.status(400).json({
                success: false,
                error: "Please provide all required fields"
            });
        }

        // 1. Map website property IDs to Salesforce IDs
        const propertyMap = {
            "sunset-villa": process.env.SF_PROPERTY_SUNSET_VILLA
            
        };

        const propertyId = propertyMap[property];

        if (!propertyId) {
            return res.status(400).json({
                success: false,
                error: "Invalid property mapping"
            });
        }

        // 2. Authenticate with Salesforce
        const authResponse = await fetch(
            `${process.env.SF_LOGIN_URL}/services/oauth2/token`,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/x-www-form-urlencoded"
                },
                body: new URLSearchParams({
                    grant_type: "client_credentials",
                    client_id: process.env.SF_CLIENT_ID,
                    client_secret: process.env.SF_CLIENT_SECRET
                })
            }
        );

        const auth = await authResponse.json();

        if (!authResponse.ok) {
            throw new Error(
                auth.error_description || "Salesforce authentication failed"
            );
        }

        const baseUrl = auth.instance_url;
        const token = auth.access_token;
        const version = process.env.SF_API_VERSION || "v65.0";

        // 3. Find existing Contact by email
        const escapedEmail = email.trim()
            .replace(/\\/g, "\\\\")
            .replace(/'/g, "\\'");

        const soql = `SELECT Id FROM Contact WHERE Email = '${escapedEmail}' LIMIT 1`;

        const queryResponse = await fetch(
            `${baseUrl}/services/data/${version}/query/?q=${encodeURIComponent(soql)}`,
            {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        );

        const queryData = await queryResponse.json();

        if (!queryResponse.ok) {
            throw new Error(JSON.stringify(queryData));
        }

        let contactId;

        // 4. Create Contact if not found
        if (queryData.records.length > 0) {
            contactId = queryData.records[0].Id;
        } else {
            const nameParts = customerName.trim().split(/\s+/);

            const contactResponse = await fetch(
                `${baseUrl}/services/data/${version}/sobjects/Contact`,
                {
                    method: "POST",
                    headers: {
                        Authorization: `Bearer ${token}`,
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        FirstName: nameParts.slice(0, -1).join(" ") || null,
                        LastName: nameParts[nameParts.length - 1],
                        Email: email.trim(),
                        Phone: phone.trim()
                    })
                }
            );

            const contactData = await contactResponse.json();

            if (!contactResponse.ok) {
                throw new Error(JSON.stringify(contactData));
            }

            contactId = contactData.id;
        }

        // 5. Create Property Enquiry
        const enquiryResponse = await fetch(
            `${baseUrl}/services/data/${version}/sobjects/Property_Enquiery__c`,
            {
                method: "POST",
                headers: {
                    Authorization: `Bearer ${token}`,
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    Customer__c: contactId,
                    Email__c: email.trim(),
                    Property__c: propertyId
                })
            }
        );

        const enquiryData = await enquiryResponse.json();

        if (!enquiryResponse.ok) {
            throw new Error(JSON.stringify(enquiryData));
        }

        // 6. Return Salesforce record ID to website
        return res.status(201).json({
            success: true,
            message: "Enquiry created successfully",
            enquiryId: enquiryData.id
        });

    } catch (error) {
        console.error("Enquiry integration error:", error);

        return res.status(500).json({
            success: false,
            error: error.message
        });
    }
}
