// const { S3Client, PutObjectCommand, GetObjectCommand, DeleteObjectCommand } = require('@aws-sdk/client-s3');

// const s3 = new S3Client({
//   region: process.env.AWS_REGION || 'eu-west-2',
//   credentials: {
//     accessKeyId:     process.env.AWS_ACCESS_KEY_ID,
//     secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
//   }
// });

// const BUCKET = process.env.S3_BUCKET_NAME;

// const uploadToS3 = async (key, body, contentType) => {
//   await s3.send(new PutObjectCommand({
//     Bucket:      BUCKET,
//     Key:         key,
//     Body:        body,
//     ContentType: contentType || 'application/octet-stream',
//   }));
//   return key;
// };

// const downloadFromS3 = async (key) => {
//   const response = await s3.send(new GetObjectCommand({ Bucket: BUCKET, Key: key }));
//   const chunks = [];
//   for await (const chunk of response.Body) chunks.push(chunk);
//   return Buffer.concat(chunks);
// };

// const deleteFromS3 = async (key) => {
//   await s3.send(new DeleteObjectCommand({ Bucket: BUCKET, Key: key }));
// };

// module.exports = { uploadToS3, downloadFromS3, deleteFromS3 };
