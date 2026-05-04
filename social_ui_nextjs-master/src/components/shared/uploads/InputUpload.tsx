import { alertActions } from '@store/action';
import { formatBytes, removeFile } from '@utils/function';
import { ChangeEvent, useState } from 'react';
import { useDispatch } from 'react-redux';
import { FileUpload } from 'src/interface/file-upload';
import { isString } from 'lodash';
import axios from 'axios';
import styled from 'styled-components';
import classNames from 'classnames';
import { If } from '@components/condition';
import moment from 'moment';
import { Spin } from 'antd';

function getFileIcon(mimeType: string) {
  const icons = {
    'application/pdf': '/icons/pdf.svg',
    'image/png': '/icons/png.svg',
    'image/jpeg': '/icons/jpg.svg',
    'image/jpg': '/icons/jpg.svg',
  };
  return icons[mimeType] || 'Unknow File Icon';
}

interface Props {
  maxSize?: number;
  maxLength?: number;
  file: FileUpload | null;
  onChange: (file: FileUpload | null) => void;
  className?: string;
  placeholder?: string;
  title: string;
  required?: boolean;
  error?: string;
  disabled?: boolean;
}

export const InputUpload = (props: Props) => {
  const {
    file,
    onChange,
    required,
    title,
    className,
    placeholder,
    disabled,
    error,
    maxSize = 5,
  } = props;

  const dispatch = useDispatch();
  const [progress, setProgress] = useState(0);
  const [errorMessage, setErrorMessage] = useState('');
  const [uploading, setUploading] = useState(false);

  const handleChangeFile = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files[0];

    if (file?.size > maxSize * 1024 * 1024) {
      setErrorMessage(`Tải lên thất bại, kích thước vượt quá ${maxSize}MB.`);
    }

    if (file) {
      startUpload(file);
    }
  };

  const onUploadProgress = (progressEvent: any) => {
    const progressNumber = (progressEvent.loaded / progressEvent.total) * 100;
    setProgress(progressNumber);
  };

  const removeFilePath = (file: FileUpload) => {
    removeFile(file?.path).catch(() => {});

    onChange(null);
  };

  const startUpload = async (file: File) => {
    setErrorMessage('');
    setUploading(true);
    setProgress(0);

    try {
      // const response = await uploadsApi.uploadSingleFile(file, onUploadProgress);
      // const path = response?.data?.path;
      // if(!response || !isString(path)) throw new Error('Upload Error')
      // onChange(response?.data)
         const mockData: FileUpload = {
        filename: file.name,
        mimetype: file.type,
        size: file.size,
        path: URL.createObjectURL(file), // chỉ chạy client vì đã disable SSR
        uploadDate: new Date(),
      };

      // fake delay
      await new Promise((res) => setTimeout(res, 1000));
      onChange(mockData);
      setUploading(false);
    } catch (error) {
      dispatch(alertActions.alertError('Download file not success'));
    } finally {
      setProgress(0);
      setUploading(false);
    }
  };

//   const downloadFile = async (file: FileUpload) => {
//     try {
//       const response = await axios.get(file.path, {
//         method: 'GET',
//         headers: {
//           'Content-Type': file.mimetype,
//         },
//         responseType: 'blob',
//       });

//       //create blob link to download

//       const url = window.URL.createObjectURL(new Blob([response.data]));
//       const link = document.createElement('a');
//       link.href = url;
//       document.body.appendChild(link);
//       link.click();
//       link?.parentNode?.removeChild(link);
//     } catch (error) {
//       dispatch(alertActions.alertError('Error to upload image'));
//     }
//   };
const downloadFile = (file: FileUpload) => {
  try {
    const link = document.createElement('a');

    link.href = file.path; // 👈 blob URL từ upload
    link.download = file.filename; // 👈 tên file khi tải

    document.body.appendChild(link);
    link.click();
    link.remove();
  } catch (error) {
    dispatch(alertActions.alertError('Download fail'));
  }
};
  return (
    <Container>
      {title && (
        <label htmlFor="input-upload" className="text-purple-700 font-medium mb-1 md:mb-2 block">
          {title} {required && <span className="text-red-600">*</span>}
        </label>
      )}
      <button
        type="button"
        disabled={disabled}
        className={classNames(
          'h-12 w-full border border-gray-300 rounded-md hover:border-yellow-600 cursor-pointer',
          { '!border-red-600': error || errorMessage }
        )}
      >
        <If
          condition={file}
          Then={
            <div className="h-full w-full text-left flex items-center gap-4">
              <div className="flex-1 flex py-1.5 px-4 gap-2 items-center">
                <img src={getFileIcon(file?.mimetype)} alt="" className="flex-shrink-0" />
                <div>
                  <div className="text-sm font-bold text-gray-500 line-clamp-1">
                    {file?.filename}
                  </div>
                  <div className="text-xs font-medium text-gray-500 flex items-center">
                    <span>{moment(file?.uploadDate).format('DD MMM, YYYY')}</span>
                    <span className="inline-block mx-1 w-1 bg-gray-500 rounded-full" />
                    <span>{formatBytes(file?.size)}</span>
                  </div>
                </div>
              </div>
              <div className="inline-flex items-center gap-2 px-4 py-3.5">
                <button type="button" onClick={() => removeFilePath(file)}>
                  Trash
                </button>

                <button type="button" onClick={() => downloadFile(file)}>
                  Download
                </button>
              </div>
            </div>
          }
          Else={
            <div className='h-full w-full text-left py-3 px-4 flex items-center gap-4'>
                <div className='flex-1 line-clamp-1 text-base flex items-center' style={{color: 'rgba(0,0,0,0.25)'}}>
                    {placeholder}
                </div>
                <button type='button' disabled={uploading||disabled} onClick={()=> document.getElementById('file-input').click()} 
                className='w-8 h-6 inline-flex items-center justify-center border border-gray-500 bg-white rounded'    
                >
                    <If
                    condition={uploading}
                    Then={<Spin size="small" />}
                    Else={<img className='w-4' src='/icons/upload.svg' alt=''/>}
                    />
                </button>
                <input
                type='file'
                id='file-input'
                accept='.png, .pdf, .jpeg, .jpg'
                onChange={handleChangeFile}
                />
            </div>
          }
        />
      </button>
      <If
      condition={error || errorMessage}
      Then={<span className='text-red-600 text-[10px] md:text-sm'>{error || errorMessage}</span>}
      />
    </Container>
  );
};

const Container = styled.div`
  #file-input {
    display: none;
  }
`;
