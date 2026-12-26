#!/usr/bin/env node
/**
 * Notion MCP Server
 * Provides tools for interacting with Notion API
 */

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListResourcesRequestSchema,
  ListToolsRequestSchema,
  ReadResourceRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';

const NOTION_API_URL = 'https://api.notion.com/v1';
const NOTION_VERSION = '2022-06-28';

const notionToken = process.env.NOTION_TOKEN;

if (!notionToken) {
  console.error('NOTION_TOKEN environment variable is required');
  process.exit(1);
}

async function notionRequest(endpoint, options = {}) {
  const response = await fetch(`${NOTION_API_URL}${endpoint}`, {
    ...options,
    headers: {
      Authorization: `Bearer ${notionToken}`,
      'Notion-Version': NOTION_VERSION,
      'Content-Type': 'application/json',
      ...options.headers,
    },
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: response.statusText }));
    throw new Error(
      `Notion API error: ${response.status} - ${error.message || JSON.stringify(error)}`
    );
  }

  return response.json();
}

const server = new Server(
  { name: 'notion-mcp', version: '1.0.0' },
  { capabilities: { tools: {}, resources: {} } }
);

server.setRequestHandler(ListToolsRequestSchema, async () => ({
  tools: [
    {
      name: 'notion_search',
      description: 'Search Notion pages and databases',
      inputSchema: {
        type: 'object',
        properties: {
          query: { type: 'string', description: 'Search query' },
          filter: {
            type: 'object',
            properties: {
              value: { type: 'string', enum: ['page', 'database'] },
              property: { type: 'string', enum: ['object'] },
            },
          },
          page_size: { type: 'number', default: 10 },
        },
        required: ['query'],
      },
    },
    {
      name: 'notion_get_page',
      description: 'Get a Notion page by ID',
      inputSchema: {
        type: 'object',
        properties: {
          page_id: { type: 'string', description: 'Notion page ID' },
        },
        required: ['page_id'],
      },
    },
    {
      name: 'notion_get_blocks',
      description: 'Get blocks (content) of a Notion page',
      inputSchema: {
        type: 'object',
        properties: {
          page_id: { type: 'string', description: 'Notion page ID' },
        },
        required: ['page_id'],
      },
    },
    {
      name: 'notion_create_page',
      description: 'Create a new page in a database or as child of a page',
      inputSchema: {
        type: 'object',
        properties: {
          parent: {
            type: 'object',
            properties: {
              type: { type: 'string', enum: ['database_id', 'page_id'] },
              database_id: { type: 'string' },
              page_id: { type: 'string' },
            },
            required: ['type'],
          },
          properties: { type: 'object', description: 'Page properties' },
          children: { type: 'array', description: 'Page content blocks' },
        },
        required: ['parent', 'properties'],
      },
    },
    {
      name: 'notion_update_page',
      description: 'Update page properties',
      inputSchema: {
        type: 'object',
        properties: {
          page_id: { type: 'string', description: 'Page ID to update' },
          properties: { type: 'object', description: 'Properties to update' },
        },
        required: ['page_id', 'properties'],
      },
    },
    {
      name: 'notion_query_database',
      description: 'Query a Notion database with filters and sorts',
      inputSchema: {
        type: 'object',
        properties: {
          database_id: { type: 'string', description: 'Database ID' },
          filter: { type: 'object', description: 'Filter object' },
          sorts: { type: 'array', description: 'Sort objects' },
          page_size: { type: 'number', default: 100 },
        },
        required: ['database_id'],
      },
    },
    {
      name: 'notion_get_database',
      description: 'Get database schema',
      inputSchema: {
        type: 'object',
        properties: {
          database_id: { type: 'string', description: 'Database ID' },
        },
        required: ['database_id'],
      },
    },
    {
      name: 'notion_append_blocks',
      description: 'Append blocks to a page',
      inputSchema: {
        type: 'object',
        properties: {
          page_id: { type: 'string', description: 'Page ID' },
          children: { type: 'array', description: 'Blocks to append' },
        },
        required: ['page_id', 'children'],
      },
    },
    {
      name: 'notion_list_users',
      description: 'List users in the workspace',
      inputSchema: { type: 'object', properties: {} },
    },
  ],
}));

server.setRequestHandler(CallToolRequestSchema, async request => {
  const { name, arguments: args } = request.params;

  try {
    switch (name) {
      case 'notion_search': {
        const result = await notionRequest('/search', {
          method: 'POST',
          body: JSON.stringify({
            query: args.query,
            filter: args.filter,
            page_size: args.page_size || 10,
          }),
        });
        return { content: [{ type: 'text', text: JSON.stringify(result, null, 2) }] };
      }

      case 'notion_get_page': {
        const result = await notionRequest(`/pages/${args.page_id}`);
        return { content: [{ type: 'text', text: JSON.stringify(result, null, 2) }] };
      }

      case 'notion_get_blocks': {
        const result = await notionRequest(`/blocks/${args.page_id}/children`);
        return { content: [{ type: 'text', text: JSON.stringify(result, null, 2) }] };
      }

      case 'notion_create_page': {
        const result = await notionRequest('/pages', {
          method: 'POST',
          body: JSON.stringify({
            parent: args.parent,
            properties: args.properties,
            children: args.children || [],
          }),
        });
        return { content: [{ type: 'text', text: JSON.stringify(result, null, 2) }] };
      }

      case 'notion_update_page': {
        const result = await notionRequest(`/pages/${args.page_id}`, {
          method: 'PATCH',
          body: JSON.stringify({ properties: args.properties }),
        });
        return { content: [{ type: 'text', text: JSON.stringify(result, null, 2) }] };
      }

      case 'notion_query_database': {
        const result = await notionRequest(`/databases/${args.database_id}/query`, {
          method: 'POST',
          body: JSON.stringify({
            filter: args.filter,
            sorts: args.sorts,
            page_size: args.page_size || 100,
          }),
        });
        return { content: [{ type: 'text', text: JSON.stringify(result, null, 2) }] };
      }

      case 'notion_get_database': {
        const result = await notionRequest(`/databases/${args.database_id}`);
        return { content: [{ type: 'text', text: JSON.stringify(result, null, 2) }] };
      }

      case 'notion_append_blocks': {
        const result = await notionRequest(`/blocks/${args.page_id}/children`, {
          method: 'PATCH',
          body: JSON.stringify({ children: args.children }),
        });
        return { content: [{ type: 'text', text: JSON.stringify(result, null, 2) }] };
      }

      case 'notion_list_users': {
        const result = await notionRequest('/users');
        return { content: [{ type: 'text', text: JSON.stringify(result, null, 2) }] };
      }

      default:
        throw new Error(`Unknown tool: ${name}`);
    }
  } catch (error) {
    return {
      content: [{ type: 'text', text: `Error: ${error.message}` }],
      isError: true,
    };
  }
});

server.setRequestHandler(ListResourcesRequestSchema, async () => ({
  resources: [],
}));

server.setRequestHandler(ReadResourceRequestSchema, async request => {
  throw new Error(`Resource not found: ${request.params.uri}`);
});

const transport = new StdioServerTransport();
await server.connect(transport);
console.error('Notion MCP Server running on stdio');
