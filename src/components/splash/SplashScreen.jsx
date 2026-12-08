import logo from "../../assets/uangjajanlogo.png";

export default function SplashScreen() {
  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-brand-forest px-6">
      <div className="flex flex-col items-center">
        <img src={logo} alt="Logo UangJajan" className="h-20 w-20 object-contain" />

        <h1 className="mt-4 text-3xl font-bold tracking-tight text-white">UangJajan</h1>
      </div>

      <div className="absolute bottom-16 flex w-full max-w-52 flex-col items-center">
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/20">
          <div className="h-full w-1/3 animate-[loading_1.4s_ease-in-out_infinite] rounded-full bg-brand-lime" />
        </div>

        <p className="mt-4 text-xs font-medium text-white/80">Menyiapkan data dan keuangan...</p>
      </div>
    </main>
  );
}
