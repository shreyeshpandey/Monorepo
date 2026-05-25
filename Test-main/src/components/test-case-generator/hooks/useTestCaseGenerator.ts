// Test case generation hook - Fixed version
import { useState, useCallback } from 'react';
import axios from 'axios';
import type { TestCase, Filters, Story } from '../types';

export interface UseTestCaseGeneratorReturn {
    testCaseLoader: boolean;
    generateTestCases: (filters: Filters, stories: Story[], relatedStories: Story[]) => Promise<TestCase[]>;
}

/**
 * Builds the original prompt for Cohere API based on user stories and test requirements
 * This is the original prompt system that was working before refactoring
 */
const buildOriginalTestCasePrompt = (filters: Filters, stories: Story[], relatedStories: Story[]): string => {
    const basePrompt = `You are a Senior QA Engineer with 10+ years of experience in writing manual test cases for web and mobile applications.

Your task is to generate detailed and high-quality manual test cases based on the given User Story, Requirement, or API Description.

Instructions:
- Start Test Case IDs from TC-001 and increment sequentially.
- For each Test Case, provide:
  - Test Case ID
  - Title (must start with "To verify" followed by a concise description, under 15 words)
  - Pre-conditions (if applicable; else write "None")
  - Steps to Execute (3 to 7 clear, numbered steps; each starting with an action verb)
  - Expected Result (precise, measurable system behavior)

Additional Guidelines:
- No duplicate test cases
- Use realistic test data in steps
- Focus on ${filters.testCaseType || 'functional'} testing scenarios
- Ensure each test case is independent and executable
- Test cases should cover positive, negative, and edge cases where applicable
- Make steps specific and actionable (avoid vague language like "check if")
- Expected results should be clear and verifiable

Format exactly as:
**Test Case ID:** TC-XXX
**Title:** To verify [specific functionality]
**Pre-conditions:** [List conditions or "None"]
**Steps to Execute:**
1. [Action verb] [specific step]
2. [Continue with numbered steps]
**Expected Result:** [Clear, measurable outcome]

---`;

    let contentSection = '';

    // Determine scenario based on stories and related stories
    if (stories.length > 1) {
        // Scenario 1: Multiple stories combined
        const storyList = stories.map((story, index) => `${index + 1}. ${story.title}: ${story.description}`).join('\n');
        contentSection = `User Stories to Test:
${storyList}

Generate comprehensive test cases that cover the interactions between these user stories and ensure they work together seamlessly.`;
    } else if (stories.length === 1 && relatedStories.length > 0) {
        // Scenario 2: Single story with related stories context
        const mainStory = stories[0];
        const relatedList = relatedStories.map((story, index) => `${index + 1}. ${story.title}: ${story.description}`).join('\n');
        
        contentSection = `Primary User Story:
${mainStory.title}: ${mainStory.description}

Related User Stories for Context:
${relatedList}

Generate test cases primarily for the main user story while considering the related stories for integration testing where applicable.`;
    } else if (stories.length === 1) {
        // Scenario 3: Single story only
        const mainStory = stories[0];
        contentSection = `User Story:
${mainStory.title}: ${mainStory.description}

Generate comprehensive test cases for this user story covering all functional aspects.`;
    }

    return basePrompt + '\n\n' + contentSection;
};

/**
 * Parses the AI response and extracts test cases
 */
const parseTestCasesFromResponse = (response: string): TestCase[] => {
    const testCases: TestCase[] = [];
    const testCaseBlocks = response.split('---').filter(block => block.trim().length > 0);

    testCaseBlocks.forEach((block, index) => {
        const lines = block.trim().split('\n');
        const testCase: Partial<TestCase> = {};

        lines.forEach((line) => {
            const trimmedLine = line.trim();
            
            if (trimmedLine.startsWith('**Test Case ID:**')) {
                const testCaseId = trimmedLine.replace('**Test Case ID:**', '').trim();
                testCase.testCaseId = testCaseId;
                testCase.id = index + 1; // Generate numeric ID
            } else if (trimmedLine.startsWith('**Title:**')) {
                testCase.title = trimmedLine.replace('**Title:**', '').trim();
            } else if (trimmedLine.startsWith('**Pre-conditions:**')) {
                testCase.preConditions = trimmedLine.replace('**Pre-conditions:**', '').trim();
            } else if (trimmedLine.startsWith('**Steps to Execute:**')) {
                // Start collecting steps
                testCase.steps = '';
            } else if (trimmedLine.match(/^\d+\./)) {
                // This is a step
                if (testCase.steps !== undefined) {
                    testCase.steps += (testCase.steps ? '\n' : '') + trimmedLine;
                }
            } else if (trimmedLine.startsWith('**Expected Result:**')) {
                testCase.expectedResult = trimmedLine.replace('**Expected Result:**', '').trim();
            }
        });

        // Only add if we have the required fields
        if (testCase.id && testCase.testCaseId && testCase.title && testCase.steps && testCase.expectedResult) {
            testCases.push({
                id: testCase.id,
                testCaseId: testCase.testCaseId,
                title: testCase.title,
                preConditions: testCase.preConditions || 'None',
                steps: testCase.steps,
                expectedResult: testCase.expectedResult
            });
        }
    });

    return testCases;
};

/**
 * Custom hook for generating test cases using Cohere API
 * This hook manages the state and API communication for test case generation
 */
export const useTestCaseGenerator = (): UseTestCaseGeneratorReturn => {
    const [testCaseLoader, setTestCaseLoader] = useState<boolean>(false);

    const generateTestCases = useCallback(async (
        filters: Filters,
        stories: Story[],
        relatedStories: Story[]
    ): Promise<TestCase[]> => {
        if (!stories || stories.length === 0) {
            console.warn('No stories provided for test case generation');
            return [];
        }

        setTestCaseLoader(true);
        const apiKey = (window as any).env?.COHERE_API_KEY || localStorage.getItem("apiKey") || "";

        try {
            const prompt = buildOriginalTestCasePrompt(filters, stories, relatedStories);
            
            const response = await axios.post('/testlensai/cohere', {
                apiKey,
                bodyData: {
                    messages: [
                        { role: 'user', content: prompt }
                    ],
                    max_tokens: 3000,
                    temperature: 0.3,
                    model: 'command-r'
                }
            });

            if (response.data && response.data.generations && response.data.generations[0]) {
                const generatedText = response.data.generations[0].text;
                const testCases = parseTestCasesFromResponse(generatedText);
                
                if (testCases.length === 0) {
                    console.warn('No test cases could be parsed from the response');
                }
                
                return testCases;
            } else {
                console.error('Invalid response structure from Cohere API');
                return [];
            }

        } catch (error) {
            console.error('Error generating test cases:', error);
            return [];
        } finally {
            setTestCaseLoader(false);
        }
    }, []);

    return {
        testCaseLoader,
        generateTestCases
    };
};
