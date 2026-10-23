import os from "os";
import path from "path";

export const uploadDirectory = process.env.UPLOAD_DIR ||path.join(
    os.homedir(),
    "cloudVault",
    "uploads"
);