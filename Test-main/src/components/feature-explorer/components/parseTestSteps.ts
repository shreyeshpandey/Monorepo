// Helper to parse Azure DevOps test steps HTML into rows
export function parseTestSteps(stepsHtml: string, expectedResultsHtml?: string): { step: string; expected: string }[] {
    if (!stepsHtml) return [];
    if (typeof window !== 'undefined' && window.DOMParser) {
        const parser = new window.DOMParser();
        const doc = parser.parseFromString(stepsHtml, 'text/html');
        // Azure DevOps test steps are often in <step> tags
        const stepNodes = Array.from(doc.querySelectorAll('step'));
        if (stepNodes.length > 0) {
            return stepNodes.map((stepNode) => {
                const paramStrings = stepNode.querySelectorAll('parameterizedString');
                // First paramString is step/action, second is expected result
                const stepText = paramStrings[0]?.textContent || '';
                const expectedText = paramStrings[1]?.textContent || '';
                return {
                    step: stepText.replace(/<[^>]+>/g, '').trim(),
                    expected: expectedText.replace(/<[^>]+>/g, '').trim()
                };
            });
        }
        // Fallback: try to split by <div> or <p>
        const divs = Array.from(doc.querySelectorAll('div, p'));
        if (divs.length > 0) {
            return divs.map((div) => ({
                step: (div.textContent || '').replace(/<[^>]+>/g, '').trim(),
                expected: expectedResultsHtml?.replace(/<[^>]+>/g, '').trim() || ''
            }));
        }
    }
    // Fallback: plain text
    return stepsHtml ? [{ step: stepsHtml.replace(/<[^>]+>/g, '').trim(), expected: expectedResultsHtml?.replace(/<[^>]+>/g, '').trim() || '' }] : [];
}
