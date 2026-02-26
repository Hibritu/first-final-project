import { Link } from "react-router-dom";
import { Button } from "../components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import {
  Trash2,
  Users,
  BarChart3,
  Shield,
  ArrowRight,
} from "lucide-react";
import { useTranslation } from "../hooks/useTranslation";

const Home = () => {
  const { t } = useTranslation();

  const features = [
    {
      icon: <Trash2 className="w-7 h-7 text-white" />,
      title: t("home.features.items.smartCollection.title"),
      desc: t("home.features.items.smartCollection.desc"),
    },
    {
      icon: <Users className="w-7 h-7 text-white" />,
      title: t("home.features.items.communityDriven.title"),
      desc: t("home.features.items.communityDriven.desc"),
    },
    {
      icon: <BarChart3 className="w-7 h-7 text-white" />,
      title: t("home.features.items.analytics.title"),
      desc: t("home.features.items.analytics.desc"),
    },
    {
      icon: <Shield className="w-7 h-7 text-white" />,
      title: t("home.features.items.secure.title"),
      desc: t("home.features.items.secure.desc"),
    },
  ];

  const stats = [
    { number: "50k+", label: t("home.stats.requests") },
    { number: "120+", label: t("home.stats.cities") },
    { number: "10k+", label: t("home.stats.users") },
    { number: "99%", label: t("home.stats.satisfaction") },
  ];

  return (
    <div className="min-h-screen bg-white text-black dark:bg-black dark:text-white overflow-hidden">

      <Navbar />

      {/* BACKGROUND GLOW */}
      <div className="absolute inset-0 -z-10">
        <div className="absolute top-1/4 left-1/3 w-[500px] h-[500px] bg-emerald-400/30 blur-[160px]" />
        <div className="absolute bottom-0 right-1/4 w-[500px] h-[500px] bg-cyan-400/20 blur-[160px]" />
      </div>

      <main>
        {/* HERO */}
        <section className="container mx-auto px-15 py-28 text-center">
          <Badge className="mb-10 px-7 py-3 rounded-full bg-white/10 text-white">
            ♻️ {t("home.hero.badge")}
          </Badge>

          <h1 className="text-5xl md:text-7xl font-bold tracking-tight mb-6">
            {t("home.hero.title")
              .split("\n")
              .map((line, i) => (
                <span key={i}>
                  {i > 0 && <br />}
                  {line}
                </span>
              ))}
          </h1>

          <p className="text-lg md:text-xl text-white/70 max-w-2xl mx-auto mb-10">
            {t("home.hero.subtitle")}
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/register">
              <Button
                size="lg"
                variant="outline"
                className="rounded-full border-white/30 text-white hover:bg-white/10"
              >
                {t("Get Started")}
                <ArrowRight className="ml-2 w-4 h-4" />
              </Button>
            </Link>

            <Link to="/about">
              <Button
                size="lg"
                variant="outline"
                className="rounded-full border-white/30 text-white hover:bg-white/10"
              >
                {t("home.hero.secondaryCta")}
              </Button>
            </Link>
          </div>
        </section>

        {/* FEATURES */}
        <section className="container mx-auto px-6 py-24">
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((f, i) => (
              <Card
                key={i}
                className="bg-white/5 border-white/10 backdrop-blur-xl rounded-2xl hover:bg-white/10 transition"
              >
                <CardHeader className="text-center">
                  <div className="mx-auto mb-4 p-3 rounded-full bg-white/10 w-fit">
                    {f.icon}
                  </div>
                  <CardTitle className="text-white">
                    {f.title}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription className="text-white/70 text-center">
                    {f.desc}
                  </CardDescription>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        {/* STATS */}
        <section className="container mx-auto px-6 py-20">
          <div className="grid md:grid-cols-4 gap-8 text-center">
            {stats.map((s, i) => (
              <div key={i}>
                <div className="text-4xl font-bold text-white mb-2">
                  {s.number}
                </div>
                <div className="text-white/60">{s.label}</div>
              </div>
            ))}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default Home;
