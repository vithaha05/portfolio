import { PortfolioRoot } from "@/components/PortfolioRoot";
import { profile } from "@/data/profile";
import { projects } from "@/data/projects";
import { skillCategories } from "@/data/skills";

export default function Home() {
  return (
    <>
      <PortfolioRoot />
      <noscript>
        <main className="mx-auto max-w-4xl space-y-8 bg-[#0f0e0c] p-8 text-[#F5F0E8]">
          <header className="space-y-2 border-b border-[#F59E0B]/20 pb-6">
            <p>{profile.location}</p>
            <h1 className="text-3xl font-bold">{profile.fullName}</h1>
            <p>{profile.subtitle}</p>
            <p>{profile.heroSummary}</p>
            <p>{profile.availability.label}</p>
          </header>

          <section aria-label="About">
            <h2>About</h2>
            <p>{profile.bio}</p>
          </section>

          <section aria-label="Experience">
            <h2>Experience</h2>
            <ul>
              {profile.experience.map((exp) => (
                <li key={exp.id}>
                  <strong>
                    {exp.role} — {exp.organization}
                  </strong>{" "}
                  ({exp.period}): {exp.summary}
                </li>
              ))}
            </ul>
          </section>

          <section aria-label="Skills">
            <h2>Skills</h2>
            <ul>
              {skillCategories.map((cat) => (
                <li key={cat.title}>
                  <strong>{cat.title}:</strong> {cat.skills.join(", ")}
                </li>
              ))}
            </ul>
          </section>

          <section aria-label="Projects">
            <h2>Projects</h2>
            <ul>
              {projects.map((project) => (
                <li key={project.id}>
                  <h3>
                    {project.title} ({project.domain})
                  </h3>
                  <p>{project.problem}</p>
                  <p>{project.description}</p>
                  <p>Stack: {project.stack.join(", ")}</p>
                  <a href={project.github}>{project.github}</a>
                </li>
              ))}
            </ul>
          </section>

          <section aria-label="Contact">
            <h2>Contact</h2>
            <ul>
              <li>
                <a href={`mailto:${profile.contact.email}`}>
                  {profile.contact.email}
                </a>
              </li>
              <li>
                <a href={profile.contact.phoneHref}>{profile.contact.phone}</a>
              </li>
              <li>
                <a href={profile.contact.github}>GitHub</a>
              </li>
              <li>
                <a href={profile.contact.linkedin}>LinkedIn</a>
              </li>
            </ul>
          </section>
        </main>
      </noscript>
    </>
  );
}
