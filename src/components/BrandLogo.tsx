type BrandLogoProps = {
  className?: string;
};

export default function BrandLogo({ className = "h-7 w-auto" }: BrandLogoProps) {
  return (
    <img
      src="/images/bf-logo-dark.svg"
      alt="BeFulfilled"
      width={168}
      height={27}
      className={className}
    />
  );
}
