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