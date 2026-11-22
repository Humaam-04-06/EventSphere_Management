import KineticGrid from "./components/originkit/ui/kineticgrid";

export default function App() {
  return (
    <main className="w-screen h-screen flex items-center justify-center bg-[#141517] overflow-hidden select-none">
      <KineticGrid
        background="#141517"
        dotColor="#a19d95"
        lineColor="#c86142"
        trailColor="#c86142"
        spacing={32}
        radius={260}
        strength={4}
        trail={false}
      />
    </main>
  );
}
