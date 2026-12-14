const productsList = document.getElementById("products");
const statusText = document.getElementById("status");
const pagination = document.getElementById('pagination');
const pageInfo = pagination.querySelector(".page-info");
let currentPage = 1;
let totalPages = 1;
const prevButton = pagination.querySelectorAll("button")[0];
const nextButton = pagination.querySelectorAll("button")[1];


function createTag(text, className){
  const tag = document.createElement("span");
  tag.className= className;
  tag.textContent = text;
  return tag;
}

function formatPrice(price){
  return price.toLocaleString('en-US', {
    style: "currency", currency:"USD"});
}


function createProductCard(product){
  const article = document.createElement("article");
  article.className = "product";
  if (product.is_featured){
    article.classList.add("featured");
  }
  if (product.stock_quantity === 0){
    article.classList.add("out-of-stock");
  }
  const  image = document.createElement("div");
  image.className = "product-image";
  if(product.is_featured){
    image.appendChild(createTag("Featured", 'tag'));
  }
  if (product.sale_price !== null){
    const discount = Math.round((1 - product.sale_price / product.price) * 100);
    image.appendChild(createTag(`-${discount}%`, "tag tag-sale"));
  }
  if (product.stock_quantity ===0){
    image.appendChild(createTag("Sold out", "tag tag-muted"));
  }

  const body= document.createElement("div");
  body.className = 'product-body';

  const title = document.createElement("h2");
  title.className = 'product-title';
  title.textContent= product.name;

  const desc = document.createElement("p");
  desc.className = "product-desc";
  desc.textContent = product.description;

  const footer = document.createElement('div');
  footer.className= 'product-footer';

  const meta = document.createElement("p");
  meta.className = "product-meta";
  if(product.stock_quantity > 0){
    meta.textContent = `★ ${product.rating_average} (${product.rating_count})  · In stock: ${product.stock_quantity} `;
  }
  else{
    meta.textContent = `★ ${product.rating_average} (${product.rating_count})  · Out of stock `;
    }

const price= document.createElement("p");
price.className = "price";
if (product.sale_price !==  null){
  const oldPrice= document.createElement("span");
  oldPrice.className = "old-price";
  oldPrice.textContent = formatPrice(product.price);
  const salePrice = document.createElement("span");
  salePrice.className = 'sale';
  salePrice.textContent = formatPrice(product.sale_price)
  
  price.appendChild(oldPrice);
  price.appendChild(salePrice);
  
  }
else{
  price.textContent = formatPrice(product.price);
}
  
const button = document.createElement("button");
button.className = "btn btn-primary btn-sm";
button.type = "button";
button.textContent = "Add to cart";
if (product.stock_quantity ===0){
  button.disabled= true;
}

footer.appendChild(price);
footer.appendChild(button);
body.appendChild(title);
body.appendChild(desc);
body.appendChild(meta);
body.appendChild(footer);
article.appendChild(image);
article.appendChild(body);

return article;
}

function showError(message){
  productsList.textContent= "";
  const error = document.createElement("p");
  error.className= "status error";
  error.textContent = message;
  productsList.appendChild(error);
}

function updatePagination(){
  pageInfo.textContent = `Page ${currentPage} of ${totalPages}`;
  prevButton.disabled = currentPage ===1;
  nextButton.disabled = currentPage=== totalPages;
}

async function loadProducts(page){
  statusText.textContent = "Loading............................";
  try{
        const response = await fetch(`/api/products?page=${page}&limit=10`, {
      headers: {Authorization: "Bearer " + localStorage.getItem("token")}
    });
    if(response.status === 401){
      localStorage.removeItem("token");
      location.reload();
      return;
    }

    const json = await response.json();
    productsList.textContent = "";
    for (const product of json.data){
      productsList.appendChild(createProductCard(product));
    }
    
    currentPage = json.pagination.page;
    totalPages = json.pagination.totalPages;
    updatePagination();
  }
  catch(error){
  showError("Failed load the products");
}
  statusText.textContent = "";
}



prevButton.addEventListener("click", function(){
  loadProducts(currentPage-1);
});

nextButton.addEventListener("click", function(){
  loadProducts(currentPage+1);
});


const loginForm = document.getElementById("login-form");
const appView = document.getElementById("app-view");
const userName = document.getElementById("user-name");
const loginError = document.getElementById("login-error");
const logoutButton = document.getElementById("logout-btn");

const token = localStorage.getItem("token");

if (token){
  const base64 = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
  const payload = JSON.parse(atob(base64));
  userName.textContent = payload.login;
  loginForm.hidden = true;
  loadProducts(1);
}
else{
  appView.hidden = true;
}

loginForm.addEventListener("submit", async function(event){
  event.preventDefault();
  const data = {login: loginForm.login.value, password: loginForm.password.value};

  const response = await fetch("/auth", {
    method: "POST",
    headers: {"Content-Type": "application/json"},
    body: JSON.stringify(data)
  });

  if (response.ok){
    const json = await response.json();
    localStorage.setItem("token", json.token);
    location.reload();
  }
  else{
    loginError.textContent = "Wrong login or password";
  }
});

logoutButton.addEventListener("click", function(){
  localStorage.removeItem("token");
  location.reload();
});