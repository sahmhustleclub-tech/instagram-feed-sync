const { Client } = require("@notionhq/client");

const notion = new Client({
  auth: process.env.NOTION_TOKEN
});

function getImageUrlFromContentMedia(filesProp) {
  if (!filesProp || !Array.isArray(filesProp.files) || filesProp.files.length === 0) {
    return "";
  }

  const firstFile = filesProp.files[0];

  if (firstFile.type === "file" && firstFile.file?.url) {
    return firstFile.file.url;
  }

  if (firstFile.type === "external" && firstFile.external?.url) {
    return firstFile.external.url;
  }

  return "";
}

exports.handler = async function () {
  try {
    const response = await notion.databases.query({
      database_id: process.env.NOTION_DATABASE_ID,
      filter: {
        property: "In the Feed",
        checkbox: {
          equals: true
        }
      },
      sorts: [
        {
          property: "Feed Order #",
          direction: "ascending"
        }
      ]
    });

    const posts = response.results.map((page) => {
      const props = page.properties;

      const mediaImage = getImageUrlFromContentMedia(props["Content Media"]);
      const fallbackUrl = props["Content URL"]?.url || "";
      const finalImageUrl = mediaImage || fallbackUrl;

      return {
        id: page.id,
        name: props.Name?.title?.[0]?.plain_text || "Untitled",
        postDate: props.Date?.date?.start || null,
        feedOrder: props["Feed Order #"]?.number || 0,
        imageUrl: finalImageUrl
      };
    });

    return {
      statusCode: 200,
      body: JSON.stringify({ posts })
    };
  } catch (error) {
    return {
      statusCode: 500,
      body: JSON.stringify({
        error: error.message
      })
    };
  }
};