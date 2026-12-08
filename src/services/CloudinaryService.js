
const CloudinaryConfig = require("../config/cloudinary.config");
const cloudinary = CloudinaryConfig.connect();
const { Readable } = require("stream");

class CloudinaryService {

    static async uploadImage(buffer, folder = "gemstones") {
        return new Promise((resolve, reject) => {

            const uploadStream = cloudinary.uploader.upload_stream(
                {
                    folder,
                    resource_type: "image"
                },
                (error, result) => {
                    if (error) return reject(error);

                    resolve({
                        url: result.secure_url,
                        public_id: result.public_id
                    });
                }
            );

            Readable.from(buffer).pipe(uploadStream);
        });
    }

    static async deleteImage(publicId) {
        if (!publicId) return null;

        return cloudinary.uploader.destroy(publicId);
    }

    static async deleteMultipleImages(publicIds = []) {
        const ids = publicIds.filter(Boolean);

        if (!ids.length) return [];

        return cloudinary.api.delete_resources(ids);
    }
}

module.exports = CloudinaryService;
