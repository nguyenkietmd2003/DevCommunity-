import { UploadFile } from 'antd';
import imageCompression from 'browser-image-compression';

export const resizeUploadFile = async (file: UploadFile, size: number = 2): Promise<File> => {
  return await imageCompression(file?.originFileObj, {
    maxSizeMB: size,
    maxWidthOrHeight: 2700,
    useWebWorker: true,
    fileType: file?.originFileObj?.type?.split('/')?.[1],
  });
};

export const removeFile = async (path: string) => {
  if (!path) return;
  try {
    // await uploadsApi.removeSingleFile(path);
  } catch (err) {
    return null;
  }
};

export function formatBytes(bytes: number, decimals = 2) {
  if (!+bytes) return '0 Bytes';

  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB', 'PB', 'EB', 'ZB', 'YB'];

  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(dm))} ${sizes[i]}`;
}

export const uploadFile = async (file) => {
  try {
    // const response = await uploadsApi.uploadSingleFile(file);
    // return response.data;
  } catch (err) {
    return null;
  }
};
