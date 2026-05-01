const fs = require('fs/promises');
const crypto = require('crypto');
const path = require('path');
const { PutObjectCommand, S3Client } = require('@aws-sdk/client-s3');
const { env } = require('../config/env');

let s3Client;

async function uploadImage(file, folder) {
  if (!file) return null;
  const extension = path.extname(file.originalname) || '.jpg';
  const key = `${folder}/${crypto.randomUUID()}${extension}`;

  if (env.storageDriver === 's3') {
    if (!s3Client) {
      s3Client = new S3Client({
        region: env.aws.region,
        credentials: {
          accessKeyId: env.aws.accessKeyId,
          secretAccessKey: env.aws.secretAccessKey
        }
      });
    }

    await s3Client.send(
      new PutObjectCommand({
        Bucket: env.aws.bucket,
        Key: key,
        Body: file.buffer,
        ContentType: file.mimetype
      })
    );

    return `https://${env.aws.bucket}.s3.${env.aws.region}.amazonaws.com/${key}`;
  }

  const uploadDir = path.join(process.cwd(), 'uploads', folder);
  await fs.mkdir(uploadDir, { recursive: true });
  const diskPath = path.join(uploadDir, path.basename(key));
  await fs.writeFile(diskPath, file.buffer);
  return `${env.publicBaseUrl}/uploads/${folder}/${path.basename(key)}`;
}

async function uploadMany(files = [], folder) {
  return Promise.all(files.map((file) => uploadImage(file, folder)));
}

module.exports = { uploadImage, uploadMany };
