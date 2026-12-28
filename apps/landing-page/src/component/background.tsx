export default function Background() {
   return (
      <div
         className="fixed inset-0 opacity-10 bg-cover bg-center pointer-events-none z-0"
         style={{
            backgroundImage: `radial-gradient(#0284c7 1px, transparent 1px)`,
            backgroundSize: `24px 24px`,
         }}
      />
   );
}
