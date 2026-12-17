function getCart(){try{return JSON.parse(localStorage.getItem("shopeasy_cart")||"[]")}catch(e){return[]}}
function saveCart(cart){localStorage.setItem("shopeasy_cart",JSON.stringify(cart));updateCartCount();animateCart()}
function updateCartCount(){const count=getCart().reduce((sum,item)=>sum+item.quantity,0);const badge=document.getElementById("cart-count");if(badge)badge.textContent=count}
function animateCart(){const cart=document.querySelector(".cart-nav");if(cart){cart.classList.remove("bump");void cart.offsetWidth;cart.classList.add("bump")}}
function money(value){return "₹"+Number(value).toFixed(2)}
function getWishlist(){try{return JSON.parse(localStorage.getItem("shopeasy_wishlist")||"[]")}catch(e){return[]}}
function saveWishlist(items){localStorage.setItem("shopeasy_wishlist",JSON.stringify(items))}
function toggleWishlist(id){let items=getWishlist();const active=items.includes(id);items=active?items.filter(item=>item!==id):[...items,id];saveWishlist(items);document.querySelectorAll('.wishlist-btn[data-id="'+id+'"]').forEach(button=>{button.classList.toggle("active",!active);button.textContent=!active?"♥":"♡"})}
function escapeHtml(value){return String(value).replace(/[&<>"']/g,char=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]))}

document.addEventListener("DOMContentLoaded",()=>{
    document.querySelectorAll("img").forEach(image=>{
        image.addEventListener("error",()=>{
            if(!image.dataset.fallback){image.dataset.fallback="true";image.src="data:image/svg+xml;charset=UTF-8,"+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="800" height="800"><rect width="100%" height="100%" fill="#EEF1E8"/><circle cx="400" cy="360" r="120" fill="#718B75" opacity=".25"/><text x="400" y="560" text-anchor="middle" font-family="Arial" font-size="42" fill="#536D57">ShopEasy</text></svg>')}
        });
    });
    updateCartCount();
    const progress=document.getElementById("scroll-progress");
    const backToTop=document.getElementById("back-to-top");
    const navbar=document.getElementById("navbar");
    const onScroll=()=>{
        const amount=document.documentElement.scrollHeight-window.innerHeight;
        if(progress)progress.style.width=(amount>0?(window.scrollY/amount)*100:0)+"%";
        if(backToTop)backToTop.classList.toggle("visible",window.scrollY>550);
        if(navbar)navbar.classList.toggle("scrolled",window.scrollY>30);
    };
    window.addEventListener("scroll",onScroll,{passive:true});onScroll();
    if(backToTop)backToTop.addEventListener("click",()=>window.scrollTo({top:0,behavior:"smooth"}));

    const menu=document.getElementById("menu-toggle"),links=document.getElementById("nav-links");
    if(menu&&links){menu.addEventListener("click",()=>{const open=links.classList.toggle("open");menu.setAttribute("aria-expanded",String(open));menu.classList.toggle("active",open)})}
    const searchToggle=document.getElementById("search-toggle"),navSearch=document.getElementById("nav-search");
    if(searchToggle&&navSearch){searchToggle.addEventListener("click",()=>{navSearch.classList.toggle("open");if(navSearch.classList.contains("open"))navSearch.querySelector("input").focus()})}

    const revealObserver=new IntersectionObserver(entries=>{entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add("visible");revealObserver.unobserve(entry.target)}})},{threshold:.12});
    document.querySelectorAll(".reveal").forEach(element=>revealObserver.observe(element));

    const wishlist=getWishlist();
    document.querySelectorAll(".wishlist-btn").forEach(button=>{const id=Number(button.dataset.id);if(wishlist.includes(id)){button.classList.add("active");button.textContent="♥"}button.addEventListener("click",()=>toggleWishlist(id))});

    document.querySelectorAll(".add-cart").forEach(button=>{
        button.addEventListener("click",()=>{
            const cart=getCart(),id=Number(button.dataset.id);
            const existing=cart.find(item=>item.id===id);
            const image=button.dataset.image||button.closest(".product-card")?.querySelector("img")?.src||"";
            if(existing)existing.quantity+=1;else cart.push({id,name:button.dataset.name,price:Number(button.dataset.price),quantity:1,image});
            saveCart(cart);
            const original=button.textContent;button.textContent="Added ✓";button.classList.add("added");setTimeout(()=>{button.textContent=original;button.classList.remove("added")},900);
        });
    });

    const modal=document.getElementById("quick-view-modal");
    if(modal){
        document.querySelectorAll(".quick-view").forEach(button=>button.addEventListener("click",()=>{
            document.getElementById("quick-image").src=button.dataset.image;
            document.getElementById("quick-image").alt=button.dataset.name;
            document.getElementById("quick-category").textContent=button.dataset.category;
            document.getElementById("quick-title").textContent=button.dataset.name;
            document.getElementById("quick-rating").textContent=button.dataset.rating;
            document.getElementById("quick-price").textContent=money(button.dataset.price);
            document.getElementById("quick-description").textContent=button.dataset.description;
            const add=document.getElementById("quick-add");
            add.dataset.id=button.dataset.id;add.dataset.name=button.dataset.name;add.dataset.price=button.dataset.price;add.dataset.image=button.dataset.image;
            modal.classList.add("open");modal.setAttribute("aria-hidden","false");document.body.classList.add("modal-open");
        }));
        document.querySelectorAll("[data-close-modal]").forEach(button=>button.addEventListener("click",closeModal));
        document.addEventListener("keydown",event=>{if(event.key==="Escape")closeModal()});
        document.getElementById("quick-add")?.addEventListener("click",event=>{
            const button=event.currentTarget,cart=getCart(),id=Number(button.dataset.id),existing=cart.find(item=>item.id===id);
            if(existing)existing.quantity+=1;else cart.push({id,name:button.dataset.name,price:Number(button.dataset.price),quantity:1,image:button.dataset.image});
            saveCart(cart);closeModal();
        });
    }

    const newsletter=document.getElementById("newsletter-form");
    if(newsletter)newsletter.addEventListener("submit",async event=>{
        event.preventDefault();const button=event.currentTarget.querySelector("button"),email=new FormData(newsletter).get("email");
        button.textContent="Joining...";
        const response=await fetch("/api/newsletter",{method:"POST",headers:{"Content-Type":"application/json","X-CSRFToken":document.querySelector('meta[name="csrf-token"]').content},body:JSON.stringify({email})});
        const result=await response.json();button.textContent=result.success?"Subscribed ✓":"Try again";if(result.success)newsletter.reset();
    });

    if(document.getElementById("cart-items"))renderCart();
    if(document.getElementById("checkout-form"))renderCheckoutSummary();

    const checkoutForm=document.getElementById("checkout-form");
    if(checkoutForm)checkoutForm.addEventListener("submit",async event=>{
        event.preventDefault();const message=document.getElementById("checkout-message"),cart=getCart();
        if(!cart.length){message.textContent="Your cart is empty.";return}
        const payload=Object.fromEntries(new FormData(checkoutForm).entries());payload.items=cart.map(item=>({id:item.id,quantity:item.quantity}));
        message.textContent="Placing your order...";
        try{const response=await fetch("/api/place-order",{method:"POST",headers:{"Content-Type":"application/json","X-CSRFToken":document.querySelector('meta[name="csrf-token"]').content},body:JSON.stringify(payload)});const result=await response.json();if(!response.ok||!result.success)throw new Error(result.message||"Unable to place order.");localStorage.removeItem("shopeasy_cart");updateCartCount();document.querySelector(".confirmation-icon")?.classList.add("visible");message.innerHTML=`<div class="confirmation-icon" style="margin:18px auto">✓</div>Order #${result.order_id} placed successfully!`;setTimeout(()=>window.location.href=`/order-confirmation/${result.order_id}`,1000)}catch(error){message.textContent=error.message}
    });

    const wishlistContainer=document.getElementById("wishlist-list");
    if(wishlistContainer){const ids=getWishlist();wishlistContainer.innerHTML=ids.length?ids.map(id=>`<a class="wishlist-link" href="/product/${id}">View saved product #${id}</a>`).join(""):'<p class="muted">You have no saved products yet.</p>'}
});

function closeModal(){const modal=document.getElementById("quick-view-modal");if(modal){modal.classList.remove("open");modal.setAttribute("aria-hidden","true");document.body.classList.remove("modal-open")}}

function cartTotals(){const cart=getCart();const subtotal=cart.reduce((sum,item)=>sum+item.price*item.quantity,0);const delivery=subtotal===0||subtotal>=999?0:50;return{subtotal,delivery,total:subtotal+delivery}}
function renderCart(){
    const container=document.getElementById("cart-items");const cart=getCart();
    if(!cart.length){container.innerHTML='<p>Your cart is empty. <a class="text-link" href="/">Browse products</a></p>'}
    else container.innerHTML=cart.map(item=>`<div class="cart-row" data-cart-id="${item.id}">${item.image?`<img class="cart-thumb" src="${escapeHtml(item.image)}" alt="${escapeHtml(item.name)}">`:'<div class="cart-thumb"></div>'}<div><strong>${escapeHtml(item.name)}</strong><p class="muted">${money(item.price)} each</p></div><div class="quantity-controls"><button type="button" onclick="changeQuantity(${item.id},-1)" aria-label="Decrease">−</button><span>${item.quantity}</span><button type="button" onclick="changeQuantity(${item.id},1)" aria-label="Increase">+</button></div><strong>${money(item.price*item.quantity)}</strong><button type="button" class="link-danger" onclick="removeItem(${item.id})">Remove</button></div>`).join("");
    const totals=cartTotals();const subtotal=document.getElementById("cart-subtotal"),delivery=document.getElementById("cart-delivery"),grand=document.getElementById("cart-grand-total");
    if(subtotal)subtotal.textContent=money(totals.subtotal);if(delivery)delivery.textContent=totals.delivery===0?"Free":money(totals.delivery);if(grand)grand.textContent=money(totals.total);
}
function renderCheckoutSummary(){const totals=cartTotals();const subtotal=document.getElementById("checkout-subtotal"),delivery=document.getElementById("checkout-delivery"),grand=document.getElementById("checkout-total");if(subtotal)subtotal.textContent=money(totals.subtotal);if(delivery)delivery.textContent=totals.delivery===0?"Free":money(totals.delivery);if(grand)grand.textContent=money(totals.total)}
function changeQuantity(id,amount){const cart=getCart();const item=cart.find(product=>product.id===id);if(item)item.quantity+=amount;saveCart(cart.filter(product=>product.quantity>0));if(document.getElementById("cart-items"))renderCart();renderCheckoutSummary()}
function removeItem(id){const row=document.querySelector(`[data-cart-id="${id}"]`);if(row){row.style.transition=".25s";row.style.opacity="0";row.style.transform="translateX(20px)";setTimeout(()=>{saveCart(getCart().filter(item=>item.id!==id));renderCart()},220)}else{saveCart(getCart().filter(item=>item.id!==id));renderCart()}}
