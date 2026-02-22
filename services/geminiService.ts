
import { GoogleGenAI, Type } from "@google/genai";
import { JobPosting, JobMonitor } from "../types";

const apiKey = process.env.API_KEY || process.env.GEMINI_API_KEY || '';
console.log('[JobPulse] API Key loaded:', apiKey ? `${apiKey.substring(0, 8)}...` : 'MISSING!');
const ai = new GoogleGenAI({ apiKey });

/**
 * Checks for new jobs using Gemini with Google Search grounding.
 * STRICT MODE: Acts as a notification gatekeeper. Rejects anything that isn't a perfect match.
 */
export const checkJobsWithGemini = async (monitor: JobMonitor): Promise<JobPosting[]> => {
  try {
    const { filters } = monitor;
    const isGeneralSearch = monitor.platform === 'Google Search';

    // Explicit instructions for the AI on where to look
    // Updated to include the comprehensive list of major platforms requested by the user
    const sourceContext = isGeneralSearch
      ? "Scan the entire web, specifically prioritizing: LinkedIn, Unstop, Wellfound (AngelList), Fiverr, Upwork, Jobrapido, Remotely, Glassdoor, Indeed, Naukri, Internshala, and other major global job boards."
      : `Scan specifically this URL: ${monitor.url}`;

    const prompt = `
      Act as a STRICT Job Notification Gatekeeper.
      
      CONTEXT: The user wants to receive a notification IF AND ONLY IF a job matches their EXACT criteria. 
      Thousands of jobs are posted every minute; your job is to filter the noise and return ONLY perfect matches.

      USER'S STRICT CRITERIA (MUST MATCH ALL):
      1. Role Keywords: "${monitor.keywords}" (Must be semantically relevant).
      2. Work Mode: "${filters.workType}" (e.g. If 'Remote', REJECT 'On-site' or 'Hybrid').
      3. Experience: "${filters.experience}" (e.g. If 'Entry', REJECT 'Senior', 'Lead', 'Staff').
      4. Job Type: "${filters.jobType}" (e.g. If 'Intern', REJECT 'Full-time').
      5. Freshness: Posted "Just now", "Minutes ago", or "Today". Max 24 hours old.

      TASK:
      - Search ${sourceContext} for recent postings.
      - For each job found, perform a STRICT FILTER CHECK:
        * Is it "${filters.workType}"? If No -> DISCARD.
        * Is it "${filters.experience}"? If No -> DISCARD.
        * Is it "${filters.jobType}"? If No -> DISCARD.
        * Is it fresh? If No -> DISCARD.
      
      OUTPUT INSTRUCTIONS:
      - Return ONLY jobs that pass ALL filters. 
      - If 0 jobs pass the strict check, return an empty array [].
      - The 'summary' field MUST explain the match (e.g. "Matched: Remote + Entry Level + Posted 5m ago").

      FALLBACK (Only if no direct links found):
      - You may return a "Search Result Page" URL ONLY IF that search page is pre-filtered to these exact specs (e.g. A LinkedIn search URL with &f_WT=2 for Remote and &f_E=2 for Entry).

      Output strictly valid JSON.
    `;

    console.log('[JobPulse] Scanning for:', monitor.keywords, '| Filters:', JSON.stringify(monitor.filters));
    const response = await ai.models.generateContent({
      model: "gemini-2.0-flash",
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              company: { type: Type.STRING },
              location: { type: Type.STRING },
              url: { type: Type.STRING },
              summary: { type: Type.STRING, description: "Proof of match (e.g. 'Remote • Entry • 5m ago')" }
            },
            required: ["title", "company", "location", "url", "summary"]
          }
        }
      }
    });

    console.log('[JobPulse] Raw response:', response.text);
    const results = JSON.parse(response.text || '[]');
    console.log('[JobPulse] Parsed results:', results.length, 'jobs found');

    const validResults = results.filter((job: any) =>
      job.url &&
      job.url.startsWith('http') &&
      job.title
    );

    return validResults.map((job: any, index: number) => ({
      id: `${monitor.id}-${Date.now()}-${index}`,
      monitorId: monitor.id,
      title: job.title,
      company: job.company,
      location: job.location || 'Remote',
      url: job.url,
      postedAt: Date.now(),
      isNew: true,
      summary: job.summary
    }));
  } catch (error: any) {
    console.error('[JobPulse] Gemini FAILED:', error?.message || error);
    console.error('[JobPulse] Full error:', JSON.stringify(error, null, 2));
    return [];
  }
};
