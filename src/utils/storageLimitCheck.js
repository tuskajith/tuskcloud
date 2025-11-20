export function checkStorageLimit(storageUsed, storageLimit, newFileSize) {
  const totalAfterUpload = storageUsed + newFileSize

  if (totalAfterUpload > storageLimit) {
    const available = storageLimit - storageUsed
    return {
      allowed: false,
      available,
      message: `Storage limit exceeded. Available space: ${formatFileSize(available)}`,
    }
  }

  return {
    allowed: true,
    available: storageLimit - totalAfterUpload,
    message: '',
  }
}

function formatFileSize(bytes) {
  if (bytes === 0) return '0 Bytes'
  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i]
}

