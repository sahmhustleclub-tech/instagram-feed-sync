const { Client } = require("@notionhq/client");

const notion = new Client({
  auth: process.env.NOTION_TOKEN
});

function addDays(dateString, daysToAdd) {
  const date = new Date(dateString + "T00:00:00");
  date.setDate(date.getDate() + daysToAdd);

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

exports.handler = async function (event) {
  try {
    const { startDate, posts } = JSON.parse(event.body);

    for (let i = 0; i < posts.length; i++) {
      const post = posts[i];
      const newDate = addDays(startDate, i);

      await notion.pages.update({
        page_id: post.id,
        properties: {
          "Feed Order #": {
            number: post.feedOrder
          },
          "Date": {
            date: {
              start: newDate
            }
          }
        }
      });
    }

    return {
      statusCode: 200,
      body: JSON.stringify({ ok: true })
    };
  } catch (error) {
    return {
      statusCode: 500,
      body: JSON.stringify({
        ok: false,
        error: error.message
      })
    };
  }
};