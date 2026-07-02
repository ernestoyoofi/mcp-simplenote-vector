import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { CallToolRequestSchema, ListToolsRequestSchema } from "@modelcontextprotocol/sdk/types.js";
import fs from "fs";
import path from "path";

async function ReadTools() {
  const toolsdir = path.join(__dirname, "tools");
  const readlist = fs.readdirSync(toolsdir);
  let tools = [];
  let fnTools = {};
  
  for (let name of readlist) {
    if (!name.endsWith(".js")) continue; // Pastikan hanya membaca file .js
    
    const imports = await import(path.join(toolsdir, name));
    const keyname = name.replace(".js", "");
    
    // PERBAIKAN: Gunakan nama yang sama persis dengan yang didaftarkan ke MCP
    const fullName = `notely_${keyname}`;
    
    fnTools[fullName] = imports.default;
    tools.push({
      name: fullName,
      ...(imports.metainfo || {})
    });
  }

  return { tools, fnTools };
}

const server = new Server(
  { name: "notely-simple-mcp", version: "1.0.0" },
  { capabilities: { tools: {} } }
);

server.setRequestHandler(ListToolsRequestSchema, async () => {
  const { tools } = await ReadTools();
  return { tools };
});

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;
  const { fnTools } = await ReadTools();

  try {
    const getTool = fnTools[name];
    if (!getTool) {
      return {
        content: [{ type: "text", text: `${name} tool mcp not register!` }]
      };
    }
    
    // Eksekusi fungsi tool kamu
    const getResult = await getTool(args);
    
    // PERBAIKAN: Karena SaveNote/SearchNote sudah me-return objek `{ content: [...] }`,
    // langsung return nilainya secara utuh tanpa dibungkus array lagi.
    return { content: [getResult] };
    
  } catch (e) {
    return {
      content: [{ type: "text", text: `Somecode have error, report: ${e.stack}` }],
      isError: true
    };
  }
});

const transport = new StdioServerTransport();
await server.connect(transport);

// import { Server } from "@modelcontextprotocol/sdk/server/index.js";
// import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
// import { CallToolRequestSchema, ListToolsRequestSchema } from "@modelcontextprotocol/sdk/types.js";
// import fs from "fs";
// import path from "path";

// async function ReadTools() {
//   const toolsdir = path.join(__dirname, "tools")
//   const readlist = fs.readdirSync(toolsdir)
//   let tools = []
//   let fnTools = {}
//   for(let name of readlist) {
//     const imports = await import(path.join(toolsdir, name))
//     const keyname = name.replace(".js","")
//     fnTools[keyname] = imports.default
//     tools.push({
//       name: `notely_${keyname}`,
//       ...(imports.metainfo || {})
//     })
//   }

//   return {
//     tools,
//     fnTools
//   }
// }

// const server = new Server(
//   {
//     name: "notely-simple-mcp",
//     version: "1.0.0",
//   },
//   {
//     capabilities: {
//       tools: {},
//     },
//   }
// );

// server.setRequestHandler(ListToolsRequestSchema, async () => {
//   const { tools } = await ReadTools()
//   return { tools }
// })

// server.setRequestHandler(CallToolRequestSchema, async (request) => {
//   const { name, arguments: args } = request.params;
//   const { fnTools } = await ReadTools()

//   try {
//     const getTool = fnTools[name]
//     if (!getTool) {
//       return {
//         content: [{ type: "text", text: `${name} tool mcp not register!` }]
//       }
//     }
//     const getResult = await getTool(args)
//     return {
//       content: [getResult]
//     }
//   } catch(e) {
//     return {
//       content: [{ type: "text", text: `Somecode have error, report: ${e.stack}` }]
//     }
//   }
// })

// const transport = new StdioServerTransport();
// await server.connect(transport);