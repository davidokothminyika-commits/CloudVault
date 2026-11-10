import pool from '../config/db.js';

export const getPlans = async (req, res) => {
    try {
        const [plans] = await pool.query(
            `SELECT
                id,
                name,
                slug,
                description,
                storage_limit_bytes,
                monthly_price,
                yearly_price,
                currency
            FROM plans
            WHERE is_active = TRUE
            ORDER BY sort_order ASC`
        );

        console.log(`This route is hit ...getplans`)
        const formattedPlans = plans.map((plan) => ({
            ...plan,
            storage_limit_gb: Number(plan.storage_limit_bytes) / (1024 ** 3)
        }));

        return res.status(200).json({
            success: true,
            count: formattedPlans.length,
            plans: formattedPlans
        });

    } catch (err) {
        console.error(err.message);
        console.error(`Failed ro retrive plans`);

        return res.status(500).json({
            success: false,
            message: "Failed to retrive available plans"
        });
    }
}

export const getPlanBySlug = async (req, res) => {
    try {
        console.log(`This route is hit ...getplansBySlug`);
        const slug = req.params?.slug;
        if (
            typeof slug !== "string" ||
            !/^[a-z0-9-]+$/.test(slug)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid plan identifier"
            });
        }

        const [plans] = await pool.query(
            `SELECT
                id,
                name,
                slug,
                description,
                storage_limit_bytes,
                monthly_price,
                yearly_price,
                currency
            FROM plans
            WHERE slug = ?
            LIMIT 1`,
            [slug]
        );

        if (plans.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Failed to retrive the specified plan"
            })
        }

        const plan = plans[0];
        const formattedPlan = {
            ...plan,
            storage_limit_gb: Number(plan.storage_limit_bytes) / (1024 ** 3)
        };

        return res.status(200).json({
            success: true,
            message: "Plan retrieved successfuly!",
            plan: formattedPlan
        });

    } catch (err) {
        console.error(err.message);
        console.error(`Failed ro retrive the plan`);

        return res.status(500).json({
            success: false,
            message: "Failed to retrive the available plan"
        });
    }
}