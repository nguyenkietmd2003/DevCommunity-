import { FileOutlined } from '@ant-design/icons';
import { Image } from 'antd';

import { IPostFile } from 'src/interface/post';

interface IProps {
  images?: string[];
  files?: IPostFile[];
}

const dinhDangDungLuong = (size?: number) => {
  if (!size) return '';
  if (size < 1024) return `${size} B`;
  if (size < 1024 * 1024) return `${Math.round(size / 1024)} KB`;
  return `${(size / (1024 * 1024)).toFixed(1)} MB`;
};

export default function PostMedia({ images = [], files = [] }: IProps) {
  const coHinhAnh = images.length > 0;
  const coFile = files.length > 0;

  if (!coHinhAnh && !coFile) return null;

  return (
    <div className="space-y-4">
      {coHinhAnh && (
        <Image.PreviewGroup>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {images.map((imageUrl, index) => (
              <div key={`${imageUrl}-${index}`} className="overflow-hidden rounded-lg border border-gray-200 bg-gray-50">
                <Image
                  src={imageUrl}
                  alt={`post-image-${index + 1}`}
                  className="h-full w-full object-cover"
                  style={{ aspectRatio: '16 / 10', objectFit: 'cover' }}
                />
              </div>
            ))}
          </div>
        </Image.PreviewGroup>
      )}

      {coFile && (
        <div className="space-y-2">
          <div className="text-sm font-semibold text-gray-900">File dinh kem</div>
          {files.map((file, index) => (
            <a
              key={file.id || file.url || index}
              href={file.url}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-3 rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-700 hover:border-blue-300 hover:bg-blue-50"
            >
              <FileOutlined className="text-blue-600" />
              <span className="min-w-0 flex-1 truncate">{file.name || file.url}</span>
              <span className="text-xs text-gray-400">{dinhDangDungLuong(file.size)}</span>
            </a>
          ))}
        </div>
      )}
    </div>
  );
}
