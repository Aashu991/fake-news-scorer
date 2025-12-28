const fetch = require('node-fetch');
const cheerio = require('cheerio');

async function scrapeArticle(url) {
  try {
    const response = await fetch(url);
    const html = await response.text();
    const $ = cheerio.load(html);

    // Remove scripts, styles, nav, footer
    $('script, style, nav, footer, aside').remove();

    let text = $('article, .content, main, p').text()
      || $('body').text();

    text = text.replace(/\s+/g, ' ').trim();
    return { success: true, text };
  } catch (err) {
    return { success: false, error: 'Failed to scrape article' };
  }
}

module.exports = { scrapeArticle };