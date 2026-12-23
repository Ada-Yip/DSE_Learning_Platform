type Props = { subtitle?: string };

export default function SiteHeader({ subtitle }: Props) {
  return (
    <header>
      <h1>DSE Conquer</h1>
      <p>{subtitle ?? 'AI-Powered Personalized Learning'}</p>
    </header>
  );
}