
export default async function handler(req, res) {

    if (req.method !== "POST") {
        return res.status(405).json({
            message: "Method not allowed"
        });
    }

    try {
        const { name, email, phone, propertyId } = req.body;

        // 1. Salesforce authentication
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
            throw new Error(auth.error_description || "Authentication failed");
        }

        // 2. Call Apex REST API
        const apexResponse = await fetch(
            `${auth.instance_url}/services/apexrest/goldengates/enquiry/`,
            {
                method: "POST",
                headers: {
                    "Authorization": `Bearer ${auth.access_token}`,
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    name,
                    email,
                    phone,
                    propertyId
                })
            }
        );

        const result = await apexResponse.json();

        if (!apexResponse.ok) {
            return res.status(apexResponse.status).json(result);
        }

        return res.status(200).json(result);

    } catch (error) {
        return res.status(500).json({
            success: false,
            error: error.message
        });
    }
}
