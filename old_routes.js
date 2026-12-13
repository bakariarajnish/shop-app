const fs = require("fs");

const handleRequest = (req, res) => {
  //console.log(req.url, req.method, req.headers);
  const url = req.url;
  const method = req.method;
  if (url === "/") {
    res.write("<html>");
    res.write("<head><title>Send Message</title></head>");
    res.write(
      "<body><form action='/message' method='post'><input type='text' name='message'/><button type='submit'>Save Message</button></form></body>",
    );
    res.write("</html>");
    return res.end();
  } else if (url === "/message" && method === "POST") {
    const reqBody = [];
    req.on("data", (chunk) => {
      console.log(chunk);
      reqBody.push(chunk);
    });

    return req.on("end", () => {
      const parsedData = Buffer.concat(reqBody).toString();
      console.log(parsedData);
      const enteredMessage = parsedData.split("=")[1];
      fs.writeFileSync("hello.txt", enteredMessage);
      res.writeHead(302, { Location: "/" });
      return res.end();
    });
  }

  res.setHeader("Content-Type", "text/html");

  res.write("<html>");
  res.write("<head><title>My First NodeJS Project</title></head>");
  res.write("<body><h1>NodeJS is powerful</h1></body>");
  res.write("</html>");
  res.end();
};

//module.exports = handleRequest;
module.exports = {
  handler: handleRequest,
  someText: "Hello, this is random text",
};

// exports.handler = handleRequest;
// exports.someText = "Hey, some text";
