import './globals.css';
import type { Metadata } from 'next';
import Providers from './providers';
import AuthInitializer from 'common/components/AuthInitializer';
import ClientLayoutWrapper from './ClientLayoutWrapper';
import { ToastContainer } from 'react-toastify';

export const metadata: Metadata = {
  title: 'Castlematic',
  description: 'Castlematic - A NexGen IoT Fleet Management Software',
};
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
      <Providers>
         <ToastContainer
             position="top-right"
             autoClose={5000}
             hideProgressBar={false}
             newestOnTop={false}
             closeOnClick
             rtl={false}
             pauseOnFocusLoss
             draggable
             pauseOnHover
             theme="light"
           />
          <AuthInitializer>
            <ClientLayoutWrapper>
              {children}
            </ClientLayoutWrapper>
          </AuthInitializer>
        </Providers>
      </body>
    </html>
  );
}
