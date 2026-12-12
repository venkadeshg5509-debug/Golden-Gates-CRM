
export default async function handler(req, res) {
    if (req.method !== "POST") {
        return res.status(405).json({
            message: "Method not allowed"
        });
    }

    try {
        const response = await fetch(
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

        const data = await response.json();

        if (!response.ok) {
            return res.status(401).json({
                success: false,
                error: data.error_description || data.error
            });
        }

        return res.status(200).json({
            success: true,
            message: "Salesforce authentication successful"
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            error: "Authentication failed"
        });
    }
}
