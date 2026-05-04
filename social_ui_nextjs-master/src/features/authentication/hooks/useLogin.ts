import { authSelector, sliceActions } from '@store/auth/auth.slice';
import { useRouter } from 'next/router';
import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { IFormLogin } from 'src/interface/auth';
import { useFormik, FormikProps } from 'formik';
import { alertActions, authActions } from '@store/action';

const initialValues: IFormLogin = {
  email: '',
  password: '',
};

export function useLogin() {
  const dispatch = useDispatch();
  const router = useRouter();
  //state
  const [loading, setLoading] = useState(false);
  const { errorsValidate } = useSelector(authSelector);
  //

  const formik: FormikProps<IFormLogin> = useFormik({
    initialValues: initialValues,
    validateOnChange: false,
    onSubmit: async (values: IFormLogin) => {
      const { email, password } = values;
      setLoading(true);
      try {
        dispatch(authActions.login(email, password));
        setLoading(false);
      } catch (error) {
        dispatch(alertActions.alertError(error?.message));
        setLoading(false);
      }
    },
  });

  return {
    loading,
    formik,
    errorsValidate,
  };
}
