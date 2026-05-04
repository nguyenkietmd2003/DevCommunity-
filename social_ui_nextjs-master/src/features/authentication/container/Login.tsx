import { If } from "@components/condition";
import { useLogin } from "../hooks/useLogin";
import { AlertCustome } from "@components/shared/alerts";
import { InputField } from "@components/shared/inputs/InputField";
import { BaseButton } from "@components/shared/buttons";
import { InputPasswordField } from "@components/shared/inputs/InputPasswordField";

export default function LoginPage() {
  const { formik, loading } = useLogin();

  return (
    <section className="flex flex-row items-center min-h-screen container-2xl bg-white">
      <div className="flex flex-col justify-center w-full pt-8 container-xl h-min md:h-full ms:pt-2 md:pt-0">
        <div className="w-full md:w-2/3 lg:max-w-[530px] p-8 lg:p-12 mx-auto shadow-[0_0_35px_0_hsla(215,9%,64%,0.15)] rounded-md bg-white">
          <div className="text-center mb-3">
            <a href="#" className="inline-block">
              LOGO
            </a>
          </div>
          <h1 className="text-center text-[calc(1.275rem_+_0.3vw)] font-medium mb-6">
            Đăng nhập bằng tài khoản của bạn
          </h1>

          <If
            // condition={errorLogin}
            condition={false}
            Then={
              <AlertCustome
                className="bg-error_10"
                messageClass="text-error"
                icon="/icons/info-circle.svg"
                message="Tài khoản không tồn tại hoặc sai mật khẩu. Bạn vui lòng thử lại."
              />
            }
          />
          <form
            onSubmit={formik.handleSubmit}
            // onChange={handleOnChange}
          >
            <InputField
              autoFocus
              formik={formik}
              name="email"
              type="text"
              label="Email"
              labelClass="text-sm text-purple_700 font-medium"
              className="h-12 py-3 pl-4 mt-2 text-base rounded-md"
              errClass="mb-1 mt-2"
              layoutClass="mb-4 input-focus input-hover"
              placeholder="Email"
              messageError={formik.errors.email}
            />

            <InputPasswordField
              formik={formik}
              label="Mật khẩu"
              name="password"
              labelClass="text-sm text-purple_700 font-medium"
              className="h-12 py-3 pl-4 pr-4 mt-2 text-base rounded-md"
              errClass="mb-1 mt-2"
              layoutClass="input-focus input-hover"
              placeholder="Mật khẩu"
              messageError={formik.errors.password}
            />

            <BaseButton
              type="submit"
              loading={loading}
              onClick={() => {}}
              className="mt-4 !px-6 h-12 w-full rounded-md text-white !text-base font-bold bg-gray-600"
            >
              Đăng nhập
            </BaseButton>
          </form>
        </div>
      </div>
    </section>
  );
}
