import { FileAddOutlined, PictureOutlined, PlusOutlined } from '@ant-design/icons';
import { InputField } from '@components/shared/inputs/InputField';
import { Button, Input, Tag } from 'antd';
import React from 'react';
import { useCreatePost } from '../hook/useCreatePost';

export default function HomePage() {
  const { formik } = useCreatePost();
  const tagNames = formik.values.tagNames || [];

  const themTag = () => {
    const tagName = (formik.values.tagInput || '').trim();
    if (!tagName || tagNames.some((item) => item.toLowerCase() === tagName.toLowerCase())) {
      formik.setFieldValue('tagInput', '');
      return;
    }

    formik.setFieldValue('tagNames', [...tagNames, tagName]);
    formik.setFieldValue('tagInput', '');
  };

  const xoaTag = (tagName: string) => {
    formik.setFieldValue(
      'tagNames',
      tagNames.filter((item) => item !== tagName),
    );
  };

  return (
    <div className="bg-gray-100 py-6">
      <form className="mx-auto space-y-4" onSubmit={formik.handleSubmit}>
        <div className="rounded-lg bg-white p-4 shadow-sm">
          <InputField
            formik={formik}
            autoFocus
            name="content"
            type="text"
            label="Ban dang nghi gi"
            labelClass="text-sm text-purple_700 font-medium"
            className="h-12 py-3 pl-4 mt-2 text-base rounded-md"
            errClass="mb-1 mt-2"
            layoutClass="mb-4 input-focus input-hover"
            placeholder="..."
          />

          <div className="mb-4">
            <Input
              value={formik.values.tagInput || ''}
              onChange={(event) => formik.setFieldValue('tagInput', event.target.value)}
              onPressEnter={(event) => {
                event.preventDefault();
                themTag();
              }}
              placeholder="Them tag bat ky..."
              suffix={
                <button type="button" onClick={themTag} className="text-blue-600">
                  <PlusOutlined />
                </button>
              }
            />
            {!!tagNames.length && (
              <div className="mt-2 flex flex-wrap gap-2">
                {tagNames.map((tagName) => (
                  <Tag key={tagName} closable onClose={() => xoaTag(tagName)} className="m-0">
                    #{tagName}
                  </Tag>
                ))}
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex gap-2">
              <Button type="default" icon={<PictureOutlined />}>
                Them image
              </Button>
              <Button type="default" icon={<FileAddOutlined />}>
                Them file
              </Button>
            </div>
            <button type="submit" className="rounded bg-blue-500 px-4 py-2 text-white">
              Dang
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
