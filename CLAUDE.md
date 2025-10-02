# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a MedDRA (Medical Dictionary for Regulatory Activities) API integration project. MedDRA is a standardized medical terminology used for regulatory activities in the pharmaceutical industry.

## Environment Configuration

- **API Key**: Stored in `.env` file as `MedDRA_API_KEY`
- **Security Note**: The `.env` file should never be committed to version control. Ensure it's listed in `.gitignore`

## Development Notes

When developing MedDRA API integrations:

1. **API Authentication**: Use the API key from environment variables, never hardcode credentials
2. **MedDRA Hierarchy**: Be aware that MedDRA follows a five-level hierarchy:
   - SOC (System Organ Class)
   - HLGT (High Level Group Term)
   - HLT (High Level Term)
   - PT (Preferred Term)
   - LLT (Lowest Level Term)
3. **Version Awareness**: MedDRA is versioned and updated biannually (March and September). Always specify which version is being used
4. **Rate Limiting**: Implement appropriate rate limiting and error handling for API calls
5. **Data Validation**: Validate MedDRA codes and terms against the current version being used

## API Integration Patterns

When implementing MedDRA API functionality:
- Use async/await patterns for API calls
- Implement proper error handling for API failures
- Cache frequently accessed MedDRA terms to reduce API calls
- Log API interactions for debugging and audit purposes
