document.getElementById("generate").addEventListener("click", async () => {
  const prompt = document.getElementById("prompt").value;
  const resultDiv = document.getElementById("result");
  const link = document.getElementById("image-link");

  resultDiv.innerHTML = "Generating...";
  link.style.display = "none";

  try {
    const res = await fetch("/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt })
    });

    const data = await res.json();
    if (data.url) {
      resultDiv.innerHTML = `<img src="${data.url}" alt="Generated Image">`;
      link.href = data.url;
      link.textContent = "View Image";
      link.style.display = "block";
    } else {
      resultDiv.innerHTML = "Failed to generate image";
    }
  } catch (err) {
    console.error(err);
    resultDiv.innerHTML = "Error occurred";
  }
});
