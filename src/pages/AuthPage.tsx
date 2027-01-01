import { useState } from 'react';
import { Formik, Form } from 'formik';
import * as Yup from 'yup';
import { useAuthStore } from '../store/useAuthStore';

const validationSchema = Yup.object({
  email: Yup.string()
    .email('Introduce un email válido')
    .required('El email es obligatorio'),
  password: Yup.string()
    .min(8, 'La contraseña debe tener al menos 8 caracteres')
    .required('La contraseña es obligatoria'),
});

export function AuthPage() {
  const [isRegister, setIsRegister] = useState(false);

  const { login, register, isLoading, error, clearError } = useAuthStore();

  const handleSubmit = async (values: { email: string; password: string }) => {
    if (isRegister) {
      await register(values);
    } else {
      await login(values);
    }
  };

  return (
    <main className="min-h-screen bg-[#FDF8F6] flex items-center justify-center px-4 py-10">
      <section className="w-full max-w-md bg-white p-8 shadow-lg border border-[#D7CBC7]">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-[#3E2723]">ARCHIVE COFFEE</h1>
          <p className="text-sm text-[#76513B] mt-2">SPECIALTY COFFEE</p>
          <h2 className="text-2xl font-semibold text-[#3E2723] mt-8">
            {isRegister ? 'Crear cuenta' : 'Bienvenido'}
          </h2>
          <p className="text-sm text-[#594333] mt-2">
            {isRegister
              ? 'Regístrate para acceder a tu cuenta.'
              : 'Inicia sesión para continuar.'}
          </p>
        </div>
        <Formik
          initialValues={{ email: '', password: '' }}
          validationSchema={validationSchema}
          onSubmit={handleSubmit}
        >
          {({ values, errors, touched, handleChange, handleBlur }) => (
            <Form className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-[#3E2723] mb-2">
                  Email
                </label>
                <input
                  type="email"
                  name="email"
                  value={values.email}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  placeholder="tu@email.com"
                  className="w-full border border-[#D7CBC7] px-4 py-3 outline-none focus:border-[#5D4037]"
                />
                {touched.email && errors.email && (
                  <p className="text-sm text-red-600 mt-1">{errors.email}</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-[#3E2723] mb-2">
                  Contraseña
                </label>
                <input
                  type="password"
                  name="password"
                  value={values.password}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  placeholder="Mínimo 8 caracteres"
                  className="w-full border border-[#D7CBC7] px-4 py-3 outline-none focus:border-[#5D4037]"
                />
                {touched.password && errors.password && (
                  <p className="text-sm text-red-600 mt-1">
                    {' '}
                    {errors.password}
                  </p>
                )}
              </div>
              {error && (
                <p className="text-sm text-red-700 bg-red-50 p-3">{error}</p>
              )}

              <button
                type="submit"
                disabled={isLoading}
                className="w-full bg-[#3E2723] text-white py-3 font-semibold hover:bg-[#5D4037] transition disabled:opacity-50"
              >
                {' '}
                {isLoading
                  ? 'Cargando...'
                  : isRegister
                    ? 'Registrarme'
                    : 'Iniciar sesión'}
              </button>
            </Form>
          )}
        </Formik>

        <div className="text-center mt-6">
          <button
            type="button"
            onClick={() => {
              clearError();
              setIsRegister(!isRegister);
            }}
            className="text-sm text-[#5D4037] underline"
          >
            {' '}
            {isRegister
              ? '¿Ya tienes cuenta? Inicia sesión'
              : '¿No tienes cuenta? Regístrate'}
          </button>
        </div>
      </section>
    </main>
  );
}

export default AuthPage;
