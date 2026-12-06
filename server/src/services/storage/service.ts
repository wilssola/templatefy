import {
	DeleteObjectCommand,
	GetObjectCommand,
	PutObjectCommand,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { Settings } from "@server/const";
import { env } from "@server/env";
import { isMetadataImg, isMetadataPdf } from "@server/utils/metadata";
import ShortUniqueId from "short-unique-id";
import { s3 } from "@server/services/storage/index.ts";

export class StorageService {
	private readonly bucket: string;

	constructor(bucket?: string) {
		this.bucket = bucket ?? env.AWS_S3_BUCKET;
	}

	async uploadFile(file: File, prefix: string): Promise<string | null> {
		try {
			const fileBuffer = await file.arrayBuffer();
			const { randomUUID } = new ShortUniqueId({ length: 24 });

			const isImg = await isMetadataImg(fileBuffer);
			const isPdf = await isMetadataPdf(fileBuffer);

			if (!isImg && !isPdf) return null;

			const fileName = `${prefix}_${randomUUID()}`;

			const command = new PutObjectCommand({
				Bucket: this.bucket,
				Key: fileName,
				Body: Buffer.from(fileBuffer),
				ContentType: file.type,
				ContentLength: file.size,
				Metadata: {
					originalName: file.name,
					uploadDate: new Date().toISOString(),
				},
			});

			await s3.send(command);

			return fileName;
		} catch (error) {
			console.error(`Error on upload file ${file.name}:`, error);
			return null;
		}
	}

	async getFile(fileName: string, prefix: string): Promise<string | null> {
		try {
			const command = new GetObjectCommand({
				Bucket: this.bucket,
				Key: `${prefix}_${fileName}`,
			});

			return await getSignedUrl(s3, command, { expiresIn: 3600 });
		} catch (error) {
			console.error(`Error on get file ${fileName}:`, error);
			return null;
		}
	}

	async deleteFile(fileName: string): Promise<boolean> {
		try {
			const command = new DeleteObjectCommand({
				Bucket: this.bucket,
				Key: fileName,
			});

			await s3.send(command);

			return true;
		} catch (error) {
			console.error(`Error on delete file ${fileName}:`, error);
			return false;
		}
	}

	async getPresignedFileUrl(
		fileName: string,
		contentType: string,
	): Promise<string | null> {
		try {
			const command = new PutObjectCommand({
				Bucket: this.bucket,
				Key: fileName,
				ContentType: contentType,
			});

			return await getSignedUrl(s3, command, {
				expiresIn: Settings.FILE_URL_EXPIRATION,
			});
		} catch (error) {
			console.error(`Error on get presigned URL for file ${fileName}:`, error);
			return null;
		}
	}
}
