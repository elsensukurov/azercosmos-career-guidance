export default function CompanionAvatar({ item, className = "" }) {
  return (
    <i
      aria-hidden="true"
      className={"block aspect-square rounded-full bg-white " + className}
      style={{
        backgroundImage: "url(/images/companions.webp)",
        backgroundSize: "500% 400%",
        backgroundPosition: `${(item.index % 5) * 25}% ${(Math.floor(item.index / 5) * 100) / 3}%`,
      }}
    />
  );
}
