
import { LoginForm } from '@/components/login-form';
import Image from 'next/image';
import { Badge } from '@/components/ui/badge';
import { Truck } from 'lucide-react';

const AppLogo = () => (
    <div className="flex items-center justify-center h-12 w-12 rounded-lg bg-primary text-primary-foreground">
        <Truck className="h-7 w-7" />
    </div>
);

export default function Home() {
  return (
    <main className="grid grid-cols-1 md:grid-cols-2 min-h-screen w-full font-sans antialiased">
       <div className="flex items-center justify-center p-6 animate-fade-in bg-background order-2 md:order-1">
        <div className="w-full max-w-sm">
            <div className="text-left mb-8">
               <div className="flex items-center gap-4 mb-4 text-foreground">
                <AppLogo />
                <span className="font-headline text-4xl font-bold tracking-tighter">Thonket Sales</span>
              </div>
              <h1 className="font-headline text-3xl font-bold tracking-tighter">
                Sales Agent Portal
              </h1>
              <p className="mt-2 text-muted-foreground">Enter your credentials to access the dashboard.</p>
            </div>
            <LoginForm />
        </div>
      </div>
      <div className="hidden md:flex flex-col items-center justify-center p-10 text-center relative overflow-hidden order-1 md:order-2">
           <Image
              src="https://picsum.photos/seed/logistics1/1200/1800"
              alt="Logistics background"
              fill
              className="object-cover"
              data-ai-hint="warehouse logistics"
            />
           <div className="absolute inset-0 bg-gradient-to-t from-primary/80 via-primary/50 to-transparent" />
           <div className="relative z-10 mt-auto max-w-md text-white text-left">
            <h2 className="font-headline text-5xl font-bold tracking-tight">
                Intelligent Logistics. Delivered.
            </h2>
            <p className="mt-4 text-lg text-white/80">
                TrackRay provides AI-powered logistics and fleet management to streamline your entire operation from order to delivery.
            </p>
          </div>
      </div>
    </main>
  );
}
