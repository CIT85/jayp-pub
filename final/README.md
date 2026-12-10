# Project: Script Workshop - AI-Assisted Educational Video Scriptwriting

**Description:** Script Workshop is a web-based app designed to help educators and content creators organize projects, develop research notes, and write scripts for educational videos. It combines traditional writing and project management tools with optional AI assistance to support brainstorming, outlining, drafting, and revising content.

**Key Facts/Inspiration:**

1. **Integrated Project Management:** Users can create and manage multiple projects, each containing scripts, research notes, outlines, and other supporting documents. A centralized Workshop provides access to document creation, editing, and organization.

2. **AI Assistance:** The application will support locally hosted AI models through Ollama and cloud-based models through OpenRouter, including free and individually selectable models. AI assistance will help users brainstorm ideas, develop outlines, draft scripts, and refine educational explanations while retaining creative control.

3. **Modern, Local-First Web Application:** Built using HTML5, CSS3, Bootstrap, and JavaScript, Script Workshop will use IndexedDB to store projects and documents locally in the browser. Its modular design will support future expansion, including additional document types, AI providers, and specialized production tools.

## Page 1: Home

```text
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Home | Script Workshop</title>
</head>
<body>
    <main>
        <h1>Script Workshop: From Idea to Production</h1>

        <h2>Turn Your Ideas into Compelling Educational Videos</h2>

        <p>
            Creating educational videos starts with a great idea, but
            transforming that idea into a well-organized, engaging script
            can be challenging. Script Workshop is a web-based creative
            workspace designed to help educators, content creators, and
            aspiring video producers organize their projects, develop
            ideas, and write effective scripts. By bringing project
            management, research notes, and script development together
            in one place, Script Workshop makes it easier to move from
            initial inspiration to a production-ready script.
        </p>

        <p>
            Script Workshop combines traditional writing tools with
            optional artificial intelligence assistance to support the
            creative process. Users can develop scripts independently
            or collaborate with AI models to brainstorm topics,
            generate outlines, refine explanations, and improve clarity.
            With support planned for local AI models through Ollama
            and cloud-based models through OpenRouter, users will have
            flexibility in choosing how AI contributes to their workflow.
        </p>

        <section>
            <h2>What Can You Do with Script Workshop?</h2>

            <ul>
                <li>
                    <strong>Organize Your Projects:</strong>
                    Create and manage individual video projects,
                    keeping related documents and materials together.
                </li>
                <li>
                    <strong>Develop Educational Scripts:</strong>
                    Write, edit, and structure scripts designed for
                    clear and engaging educational content.
                </li>
                <li>
                    <strong>Capture Ideas and Research:</strong>
                    Maintain notes, outlines, and supporting information
                    within each project.
                </li>
                <li>
                    <strong>Collaborate with AI:</strong>
                    Use artificial intelligence to brainstorm ideas,
                    develop outlines, revise text, and improve explanations.
                </li>
                <li>
                    <strong>Choose Your AI Provider:</strong>
                    Connect to locally hosted AI models through Ollama
                    or access cloud-based models through OpenRouter.
                </li>
                <li>
                    <strong>Keep Your Work Local:</strong>
                    Store projects and documents in your browser using
                    IndexedDB, without requiring an external database.
                </li>
                <li>
                    <strong>Create at Your Own Pace:</strong>
                    Work independently with traditional editing tools
                    or incorporate AI assistance whenever useful.
                </li>
            </ul>
        </section>

        <p>
            <strong>
                Your ideas. Your scripts. Your creative process.
            </strong>
        </p>
    </main>
</body>
</html>
```

## Page 2: About

```text
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>About | Script Workshop</title>
</head>
<body>
    <main>
        <h1>About Script Workshop</h1>

        <h2>
            A Creative Workspace for Educational Storytelling
        </h2>

        <p>
            Script Workshop is a web application concept developed
            to simplify the process of planning, researching, and
            writing scripts for educational videos. Its goal is to
            provide a unified environment where content creators can
            organize projects, maintain research materials, and develop
            polished scripts without switching between multiple
            unrelated applications. Whether preparing a short
            instructional video or planning a longer educational
            series, Script Workshop is intended to support the entire
            writing process from initial concept to final draft.
        </p>

        <p>
            The project is being developed as part of an HTML5 and CSS3
            web development course, with an emphasis on modern web
            design, responsive layouts, and practical browser
            technologies. The application is planned around HTML5,
            CSS3, Bootstrap, and JavaScript, using IndexedDB for
            persistent local storage. Its modular architecture is
            intended to allow new document types, editing tools,
            and AI capabilities to be added over time.
        </p>

        <section>
            <h2>Our Approach to AI-Assisted Writing</h2>

            <p>
                Script Workshop is designed around the principle that
                artificial intelligence should enhance human creativity
                rather than replace it. Users remain responsible for
                their ideas, editorial decisions, and final content,
                while AI provides optional assistance with tasks such
                as brainstorming, outlining, drafting, rewriting,
                and improving explanations.
            </p>

            <p>
                The initial AI integration is planned to support
                two complementary services:
            </p>

            <ul>
                <li>
                    <strong>Ollama:</strong>
                    Enables users to connect to locally hosted AI models,
                    providing an option for working with AI on their
                    own computers.
                </li>
                <li>
                    <strong>OpenRouter:</strong>
                    Provides access to a broad selection of cloud-based
                    AI models, including free-model routing and
                    individually selected models.
                </li>
            </ul>

            <p>
                Future development may introduce direct connections
                to major AI providers, enhanced credential security,
                additional document types, and specialized production
                tools such as teleprompter functionality.
            </p>
        </section>

        <section>
            <h2>Designed for Growth</h2>

            <p>
                Script Workshop is being planned as an extensible
                application that can grow beyond its initial classroom
                requirements. Development will prioritize functional
                features and course objectives while maintaining an
                architecture suitable for future expansion.
            </p>

            <p>
                The long-term vision is to create a flexible,
                accessible, and practical workspace that helps
                educators and creators turn complex subjects into
                understandable, engaging video content.
            </p>
        </section>

        <p>
            <strong>
                Script Workshop is about making educational content
                easier to create, one idea and one script at a time.
            </strong>
        </p>
    </main>
</body>
</html>
```

## AI Session Link

[Link to AI Chat](https://chatgpt.com/share/6ad5d75c-79f0-83e8-9904-17d17cfc2d9d)

## Week 4: Design & Layout

- Primary: deep teal blue, #247C98
- Accent: soft copper amber, #DCA66B
- Text background: midnight slate, #141D2B
- Text color: light gray, #E8EDF2

This color palette was chosen to give the application a modern, professional look without looking too futuristic. It as also partly chosen to complement the images generated for the site.

Font stack: "Segoe UI", Arial, Helvetica, sans-serif.

## Week 5: Accessibility & Layout

Font sizes changed to rem units. This will allow user customization, particularly of font size or page zoom fator, while retaining a responsive layout.

Added a CTA-box for AI API key status or input. Applied padding to adjust inner spacing between border and content, and margin to adjust outer spacing between border and other block elements.

## Week 7: Engineering Notes

The specificity score for my "section.setup-card h2" is (0,1,2). This allows that line in my style.css file to apply itself specifically to these elements and override less specific styles, such as those for ".setup-card h2" (specificity (0,1,1) and just "h2" (specificity 0,0,1).

## Week 8: Engineering Notes

- 840px breakpoint was chosen for reformatting columnar layout and resizing h1 and h2 headers because that was about the point where the h1 text wrapping became cumbersome to read due to reaching too many lines.
- Removing the default ul margins for the header nav bar eliminated the unwanted vertical space above and below it. Additionally, removing the default padding eliminated the default left padding typically used for left indentation for list items.
- Nesting the media query associates the query with the selector to keep them together in the .css file, and makes it obvious that they are associated.

## Week 9: Sub Pages

Added the following two sub-pages:

- Ollama Setup (ollama-setup.html): Linked from AI Setup (ai-setup.html) for a detailed description of why and how to set up a local LLM under Ollama, instead of using a commercial source like OpenRouter or a specific Frontier API.

- Scripting Guide (scripting-guide.html): Linked from Workshop (workshop.html) for a more detailed guide/reference to give users tips and guidelines for creating a good online educational video.
