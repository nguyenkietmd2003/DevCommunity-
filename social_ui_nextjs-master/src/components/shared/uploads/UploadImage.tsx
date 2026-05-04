import { Spin, Upload } from 'antd';
import ImgCrop from 'antd-img-crop';
import { ReactNode, useEffect, useMemo, useState } from 'react';
import { styled } from 'styled-components';

import type { RcFile, UploadChangeParam, UploadFile, UploadProps } from 'antd/es/upload/interface';
import { removeFile, resizeUploadFile, uploadFile } from '@utils/function';

interface Props {
  fileList: UploadFile[];
  maxLength?: number;
  onChangeFile: UploadProps['onChange'];
  accept?: string;
  aspect?: number;
  width?;
  height?;
  emptyComponent?: ReactNode;
  size?: number;
  error?: string;
  loading?: boolean;
  type?: 'url' | 'obj';
  title?: string;
  required?: boolean;
  description?: string;
  modalTitle?: string;
  disabled?: boolean;
}

const UploadStyle = styled(Upload)<{
  $width: number;
  $height: number;
  $isError: boolean;
  $maxLength: number;
}>`
  .ant-upload-list-picture-card-container,
  .ant-upload-select-picture-card,
  .ant-upload-span,
  .ant-upload-list-item-list-type-picture-card,
  .ant-upload-select,
  .ant-upload-list-item,
  .ant-upload-list-item-container {
    width: ${({ $width }) => (typeof $width == 'number' ? `${$width}px` : $width)} !important;
    height: ${({ $height }) => (typeof $height == 'number' ? `${$height}px` : $height)} !important;
  }
  ${({ $maxLength, $height }) =>
    $maxLength <= 1 &&
    `.ant-upload-list-picture-card {
      height: ${typeof $height == 'number' ? `${$height}px` : $height};
    }`}
  .ant-upload-span {
    border: 1px solid #e5e6eb !important;
    border-radius: 8px;
  }
  .ant-upload-list-picture-card .ant-upload-list-item-info::before {
    border-radius: 8px;
  }
  .ant-upload-list-item-actions {
    button {
      border: none;
    }
  }
  .ant-upload-select-picture-card {
    border-radius: 8px;
    border-style: solid;
    border-color: ${(props) => (props.$isError ? 'red' : '')};
  }
  .ant-upload-list-item {
    padding: 0px;
    border: none;
    a {
      border-radius: 8px;
      overflow: hidden !important;
    }
  }
  .ant-upload-span {
    img {
      object-fit: cover;
    }
  }
  .ant-progress-inner {
    display: none;
  }
  .ant-btn-icon {
    position: absolute;
    top: -50%;
    right: -50%;
    transform: translate(-10px, 0px);
  }
  .ant-upload-list-item-progress {
    width: 0px;
    height: 0px;
    position: absolute;
    top: 50%;
    right: 50%;
    transform: translate(10px, -10px);
  }
  .ant-upload-list-item-image {
    object-fit: cover !important;
  }
`;

export function UploadImage(props: Props) {
  const {
    fileList = [],
    maxLength = 1,
    onChangeFile,
    accept = 'image/*',
    aspect = 21 / 9,
    width = 82,
    height = 62,
    size = 5,
    emptyComponent = (
      <div className="flex justify-center items-center flex-col gap-2 bg-[#F4F4F6] w-full h-full ">
        <div>
          <p>IMAGEUPLOAD</p>
        </div>
        <p className="text-[#6C727F] text-[12px]">Chọn hoặc kéo thả ảnh vào đây</p>
      </div>
    ),
    error = '',
    type = 'obj',
    title = 'Hình ảnh',
    required = false,
    description,
    modalTitle,
    disabled,
  } = props;
  const [images, setImages] = useState([]);
  const [errorMessage, setErrorMessage] = useState('');

  /**
   * todo: handle validate file upload
   */
  const validatefile = (file: UploadFile, showError: boolean): boolean => {
    if (file.status != 'done') {
      const maxSizeInBytes = size * 1024 * 1024;

      if (!file?.type?.startsWith('image/')) {
        showError && setErrorMessage('File được upload không hợp lệ');
        return false;
      }
      if (file.size > maxSizeInBytes) {
        showError && setErrorMessage(`Kích thước tệp ${size}MB vượt quá giới hạn`);
        return false;
      }
      showError && setErrorMessage('');
    }
    return true;
  };

  /**
   * todo: handle validate file upload
   */
  const previewFile = async (file: File | Blob): Promise<string> => {
    return new Promise((resolve) => {
      const filereader = new FileReader();
      filereader.readAsDataURL(file);
      filereader.onload = function (evt) {
        const base64 = evt.target.result as string;
        resolve(base64);
      };
    });
  };

  /**
   * todo: handle upload an image and return a URL or file.
   */
  const handleOnChange = async ({ file, fileList, event }: UploadChangeParam<UploadFile<any>>) => {
    try {
      // remove file image
      if (file.status === 'removed') {
        setImages(fileList);
        onChangeFile({
          file,
          fileList,
          event,
        });

        if (type === 'url') {
          removeFile(file.url);
        }
      } else {
        if (validatefile(file, true)) {
          // upload file image with return value obj
          if (type === 'obj') {
            setImages(fileList);
            if (file?.response === 'ok') {
              const newFile = await resizeUploadFile(file, size);
              const base64 = await previewFile(newFile);
              const newListFile = fileList?.map((item, index) =>
                index === fileList?.length - 1
                  ? {
                      ...item,
                      ...newFile,
                      originFileObj: { ...item?.originFileObj, ...newFile },
                      thumbUrl: base64,
                    }
                  : item
              );
              setImages(file?.type?.includes('svg') ? newListFile : fileList);
              const originFileObj: RcFile = newFile as RcFile;

              onChangeFile({
                file: { ...newFile, status: 'done', originFileObj, uid: file.uid },
                fileList: newListFile,
                event,
              });
            }
          } else {
            // upload file image with return value url
            if (file.status === 'uploading' || file.status === 'done') {
              if (file?.response === 'ok') {
                const newFile = await resizeUploadFile(file, size);
                const data = await uploadFile(newFile);

                const fileUrl: UploadFile = {
                  uid: data?.path,
                  name: data?.filename,
                  status: 'done',
                  url: data?.path,
                };

                onChangeFile({
                  file: fileUrl,
                  fileList: [...images, fileUrl]?.filter((item) => item?.url),
                  event,
                });
              } else setImages(fileList);
            }
          }
        }
      }
    } catch (e) {
      setImages(fileList?.slice(1));
      setErrorMessage('Tải hình ảnh lên không thành công');
    }
  };

  useEffect(() => {
    setImages(fileList || []);
  }, [fileList]);

  useEffect(() => {
    setErrorMessage(error);
  }, [error]);

  const sizeIconDelete = useMemo(() => {
    return width > 200 || height > 200 ? 56 : width > 100 || height > 100 ? 40 : 30;
  }, [width, height]);

  return (
    <div className="flex flex-col mt-3">
      <label htmlFor="content" className="typography-h6 text-purple_700 font-medium mb-2">
        {title} {required && <span className="text-error">*</span>}
      </label>
      {description && <p className="text-xs font-normal text-gray_500 mb-2 ">{description}</p>}
      <div id="upload_image">
        <ImgCrop
          modalTitle={modalTitle}
          aspect={aspect}
          modalClassName="custom-crop-modal"
          quality={1}
          modalCancel="Hủy"
          modalOk="Xác nhận"
          fillColor="#ffffff00"
          onModalCancel={(resolve) => resolve(Upload.LIST_IGNORE)}
          beforeCrop={(file) => validatefile(file, true)}
        >
          <UploadStyle
            $width={width}
            $height={height}
            $isError={!!errorMessage}
            $maxLength={maxLength}
            id="upload"
            accept={accept}
            listType="picture-card"
            fileList={images}
            previewFile={previewFile}
            onChange={handleOnChange}
            customRequest={({ onSuccess }) => onSuccess('ok')}
            showUploadList={{
              showPreviewIcon: false,
              showRemoveIcon: true,
              removeIcon: <p>TRASH</p>,
            }}
            progress={{
              format: () => <Spin spinning />,
            }}
            disabled={disabled}
          >
            {images?.length < maxLength && emptyComponent}
          </UploadStyle>
        </ImgCrop>
      </div>
      {!!errorMessage && <p className="text-error text-sm">{errorMessage}</p>}
    </div>
  );
}
