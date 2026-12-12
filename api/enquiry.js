
export default async function handler(req, res) {
    if (req.method !== "POST") {
        return res.status(405).json({
            message: "Method not allowed"
        });
    }

    try {
        const { name, email, phone, propertyId } = req.body;

        // Next step: Connect Salesforce OAuth
        return res.status(200).json({
            success: true,
            message: "Enquiry received",
            data: { name, email, phone, propertyId }
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
}
