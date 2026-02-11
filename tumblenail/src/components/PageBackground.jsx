// Reusable background component
export default function PageBackground() {
  return (
    <>
      {/* Fixed gradient background */}
      <div className="fixed inset-0 bg-gradient-to-br from-zinc-900 via-zinc-800 to-black -z-20" />
      
      {/* Animated blob effects */}
      <div className="fixed inset-0 overflow-hidden -z-20 pointer-events-none">
        <div className="absolute rounded-full top-0 left-1/4 w-96 h-96 bg-purple-600 blur-[100px] opacity-30" />
        <div className="absolute rounded-full bottom-0 right-1/4 w-96 h-96 bg-pink-600 blur-[100px] opacity-30" />
        <div className="absolute rounded-full top-1/2 right-0 -translate-y-1/2 w-96 h-96 bg-blue-600 blur-[100px] opacity-20" />
      </div>
    </>
  );
}
