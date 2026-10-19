import db from '../config/db.js';

export const users = async (req, res) => {
    try{
        const [rows] = await db.query(
            `SELECT id, email, username, role FROM users`
        );

        const data = rows;

        if(!data) {
            return res.status(404).json({
                success: true,
                message: "No records in the databse"
            });
        }

        // console.log(data);

        return res.status(200).json({
            success: true,
            message: "Data retrieved successfuly",
            users: data
        });
    } catch (err) {
        console.error(err.message);

        return res.status(500).json({
            success: false,
            message: "Error retriving users from the database"
        });
    }
}

export const user = async (req, res) => {
    const username = req.params.username ?? {};

    if (!username) {
        return res.status(400).json({
            success: false,
            message: "Invalid or no username entered to query."
        });
    }
    
    try {
        const [row] = await db.query(
            `SELECT id, email, username, platform, url
                FROM users LEFT JOIN user_social_link ON users.id = user_social_link.user_id
                    WHERE username = ?`, [username]
        );

        console.log(users);

        const user = row[0];
        if (!user) {
            return res.status(400).json({
                success: false,
                message: "No user with that user name found"
            });
        }

        return res.status(200).json({
            success: false,
            message: "User found",
            user
        });

    } catch (err) {
        console.error(err.message);
        return res.status(500).json({
            success: false,
            message: "Unable to fetch the user"
        });
    }
}