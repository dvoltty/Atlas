# ATLAS — Academic Search & Student Resources

ATLAS is a responsive academic discovery homepage hosted on GitHub Pages.

## Current features
- Google-style academic search interface.
- Live scholarly-work search using the public OpenAlex Works API.
- Filters for articles, books and dissertations, plus a publication-year filter.
- Result metadata, abstracts where available, DOI links and open-access links.
- Direct links to Google Scholar for title-specific follow-up searches.
- Curated entry points for books, open research, education research, examinations, scholarships and online courses.
- Responsive desktop and mobile navigation.

## Deploy
This is a static GitHub Pages site. In repository settings, enable Pages from the main branch and root folder if it is not already enabled.

## Data and access notes
- OpenAlex supplies scholarly metadata; availability of abstracts and full text depends on the source record and rights.
- Google Scholar is linked as an external destination; ATLAS does not scrape or claim direct API access to Google's index.
- Scholarship and exam links lead to external providers. Users should verify eligibility, deadlines and official information.
- Past-question and textbook collections are not hosted by ATLAS yet. Add only licensed, public-domain, institution-authorized or otherwise lawfully distributable materials.

## Roadmap
1. Add a managed resource catalogue for past questions, textbooks and study notes.
2. Add verified scholarship and course listings with deadlines and update dates.
3. Add Cloudflare Worker + database for curated submissions, moderation and saved resources.
4. Add student accounts, bookmarks and personalised collections with appropriate authentication.
5. Add advanced search across multiple academic indexes and source-quality indicators.


## Central account sign-in
ATLAS delegates account creation and login to DIMA ONE. The browser uses OAuth 2.0 Authorization Code with PKCE (S256); the callback exchanges the one-time code with the DIMA ONE auth Worker and displays the verified student profile. Access tokens are held in session storage for the current browser tab. Sign out revokes the ATLAS session token.
