export class FileUpload {
  width?: number;
  height?: number;
  fieldname?: string;
  originalname?: string;
  encoding?: string;
  mimetype?: string;
  path?: string;
  size?: number;
  filename?: string;
  uploadDate?: Date;

  constructor();
  constructor(obj?: FileUpload);
  constructor(obj?: any) {
    this.width = obj?.width || 0;
    this.height = obj?.height || 0;
    this.fieldname = obj?.fiedname || '';
    this.originalname = obj?.originalname || '';
    this.encoding = obj?.encoding || '';
    this.mimetype = obj?.mimetype || '';
    this.path = obj?.path || '';
    this.size = obj?.size || 0;
    this.filename = obj?.filename || '';
    this.uploadDate = obj?.uploadDate || new Date();
  }
}
