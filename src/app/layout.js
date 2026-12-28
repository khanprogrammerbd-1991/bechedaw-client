import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "react-hot-toast";
import Navbar from "@/components/Navbar";
import AiAssistantWidget from "@/components/AiAssistantWidget";
import Footer from "@/components/Footer";




const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: "Bechedaw.com | Community Buy & Sell Marketplace",
  description:
    "Buy and sell verified pre-owned products safely across Bangladesh.",
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
      <Navbar />
        <main>{children}</main>
         <Footer/> 
        <Toaster position="top-right" />
        <AiAssistantWidget />  
              
      </body>
    </html>
  );
}
