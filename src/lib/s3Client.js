import { S3Client } from '@aws-sdk/client-s3'
import { PutObjectCommand, GetObjectCommand, DeleteObjectCommand, ListObjectsV2Command } from '@aws-sdk/client-s3'
import { getSignedUrl } from '@aws-sdk/s3-request-presigner'
import crypto from 'crypto'

const s3Client = new S3Client({
  region: process.env.AWS_REGION,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  },
})

const BUCKET_NAME = process.env.AWS_S3_BUCKET_NAME

export async function uploadFileToS3(file, employeeId, folderPath = '') {
  const fileExtension = file.name.split('.').pop()
  const fileName = `${Date.now()}-${crypto.randomBytes(8).toString('hex')}.${fileExtension}`
  const normalizedFolderPath = folderPath ? `${folderPath.replace(/\\/g, '/').replace(/\/+$/g, '')}/` : ''
  const s3Key = `assets/${employeeId}/${normalizedFolderPath}${fileName}`

  const buffer = Buffer.from(await file.arrayBuffer())
  
  const command = new PutObjectCommand({
    Bucket: BUCKET_NAME,
    Key: s3Key,
    Body: buffer,
    ContentType: file.type,
  })

  await s3Client.send(command)
  
  return {
    s3Key,
    fileName: file.name,
    fileSize: file.size,
    fileType: file.type,
  }
}

export async function getSignedDownloadUrl(s3Key, expiresIn = 3600) {
  const command = new GetObjectCommand({
    Bucket: BUCKET_NAME,
    Key: s3Key,
  })

  const url = await getSignedUrl(s3Client, command, { expiresIn })
  return url
}

export async function deleteFileFromS3(s3Key) {
  const command = new DeleteObjectCommand({
    Bucket: BUCKET_NAME,
    Key: s3Key,
  })

  await s3Client.send(command)
}

export async function listUserFiles(employeeId) {
  const prefix = `assets/${employeeId}/`
  const command = new ListObjectsV2Command({
    Bucket: BUCKET_NAME,
    Prefix: prefix,
  })

  const response = await s3Client.send(command)
  return response.Contents || []
}

export async function createUserFolder(employeeId) {
  await createFolderInS3(employeeId, '')
}

export async function createFolderInS3(employeeId, folderPath) {
  const normalizedPath = folderPath
    ? `${folderPath.replace(/\\/g, '/').replace(/\/+$/g, '')}/`
    : ''
  const key = `assets/${employeeId}/${normalizedPath}`
  const s3Key = key.endsWith('/') ? key : `${key}/`
  const command = new PutObjectCommand({
    Bucket: BUCKET_NAME,
    Key: s3Key,
    Body: '',
  })

  try {
    await s3Client.send(command)
  } catch (error) {
    console.error('Error creating folder:', error)
    throw error
  }
}

export async function deleteFolderFromS3(employeeId, folderPath) {
  const normalizedPath = folderPath
    ? `${folderPath.replace(/\\/g, '/').replace(/\/+$/g, '')}/`
    : ''
  const key = `assets/${employeeId}/${normalizedPath}`
  const deleteKey = key.endsWith('/') ? key : `${key}/`

  const command = new DeleteObjectCommand({
    Bucket: BUCKET_NAME,
    Key: deleteKey,
  })

  try {
    await s3Client.send(command)
  } catch (error) {
    console.error('Error deleting folder marker:', error)
    throw error
  }
}

