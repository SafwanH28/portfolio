import {
  Navbar,
  Hero,
  Education,
  SkillsAndExperience,
  ExtraCurricular,
  Footer,
  OpenSource,
  Projects,
  BlogPosts,
  Achievements,
} from "./components";

const App = () => {
  return (
    <div className="site-shell w-full overflow-hidden">
      <Navbar />
      <main>
        <Hero />
        <div className="color-band">
          <SkillsAndExperience />
          <Projects />
          <Education />
        </div>
        <Achievements enabled={false} />
        <BlogPosts enabled={false} />
        <OpenSource enabled={false} />
        <div className="color-band">
          <ExtraCurricular />
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default App;
