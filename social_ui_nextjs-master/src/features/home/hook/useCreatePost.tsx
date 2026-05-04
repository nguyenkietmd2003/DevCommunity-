import { alertActions } from '@store/action';
import { FormikProps, useFormik } from 'formik';
import { useDispatch } from 'react-redux';
import { IFormPost } from 'src/interface/post';
import cookie from 'react-cookies';
import { createPost } from '@apis/post';

const initialValues: IFormPost = {
  content: '',
  tagInput: '',
  tagNames: [],
};

export function useCreatePost() {
  const dispacth = useDispatch();

  const formik: FormikProps<IFormPost> = useFormik({
    initialValues: initialValues,
    validateOnChange: false,
    onSubmit: async (values: IFormPost) => {
      const { content, tagNames } = values;
      try {
        const userId = cookie.load('user_id');
        const data = {
          authorId: userId,
          content,
          images: [],
          files: [],
          tagNames: tagNames || [],
          likes: [],
          commentsCount: 0,
        };
        await createPost(data);
        formik.resetForm();
        // call api create post
        // update list
      } catch (error) {
        dispacth(alertActions.alertError(error?.message));
      }
    },
  });

  return {
    formik,
  };
}
