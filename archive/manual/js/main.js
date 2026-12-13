
//NetFront
if(navigator.userAgent.indexOf('DDO-Viewer') != -1 || navigator.userAgent.indexOf('TEST-Viewer') != -1) {
	path = window.location.pathname;
	jumpPath = path.replace("/manual/", "/manual_nfb/");
	location.href = jumpPath;
}

/*----------------------------------------------------
_ua スマホ(sp)、タブレット(tab)、その他(other)
------------------------------------------------------*/
var _ua = (function(){
	var ua = navigator.userAgent;
	if(ua.indexOf('iPhone') > 0 || ua.indexOf('iPod') > 0 || ua.indexOf('Android') > 0 && ua.indexOf('Mobile') > 0){
		return 'sp';
	}else if(ua.indexOf('iPad') > 0 || ua.indexOf('Android') > 0){
		return 'tab';
	}else{
		return 'other';
	}
})();


//ＰＣ／スマホ CSS切り替え
if (_ua=='sp') {
	document.write('<link rel="stylesheet" type="text/css" href="css/style_sp.css">');
	document.write('<link rel="stylesheet" type="text/css" href="css/contents_sp.css">');
} else {
	document.write('<!--[if lt IE 9]>');
	document.write('<script src="js/html5shiv.js"></script>');
	document.write('<![endif]-->');

	document.write('<link rel="stylesheet" type="text/css" href="css/style_pc.css">');
	document.write('<link rel="stylesheet" type="text/css" href="css/contents_pc.css">');
}


//Cookieの制御
function getCookie(name) {
	if (!name || !document.cookie) return;
	var cookies = document.cookie.split("; ");
	for (var i = 0; i < cookies.length; i++) {
		var str = cookies[i].split("=");
		if (str[0] != name) continue;
		return unescape(str[1]);
	}
	return;
}
function setCookie(name, value, domain, path, expires, secure) {
	if (!name) return;
	var str = name + "=" + escape(value);
	if (domain) {
		if (domain == 1) domain = location.hostname.replace(/^[^\.]*/, "");
		str += "; domain=" + domain;
	}
	if (path) {
		/*
		if (path == 1) path = location.pathname;
		str += "; path=" + path;
		*/
		str += "; path=/";
	}
	if (expires) {
		var nowtime = new Date().getTime();
		expires = new Date(nowtime + (60 * 1000 * expires));
		expires = expires.toGMTString();
		str += "; expires=" + expires;
	}
	if (secure && location.protocol == "https:") {
		str += "; secure";
	}
	document.cookie = str;
}


/*----------------------------------------------------
UI設定
------------------------------------------------------*/
$(function(){
var cookieName = "DDOmanual";
var platformName;

	//プラットフォーム別タイトル切り替え準備
	$("h2, .subnav a, .subnav_sp option").each(function(){
		element = $(this);
		checkText = element.text();
		checkText.split('&').forEach(function(pair){
			var splits = pair.split('=');
			var key    = splits.shift();
			var value  = splits.shift();
			element.attr("data-"+key,value);
		});
	});

	platformCheck();
	//スマホ向け
	window.onpageshow = function() {
		platformCheck();
	}

	//プラットフォーム確認
	function platformCheck() {
		checkPlatformName = getCookie(cookieName);
		if(!checkPlatformName){
			platformSelect();
		} else if (platformName != checkPlatformName) {
			platformName = checkPlatformName;
			$(".platform").val(platformName);
			platformFilter();
		}
	};

	//初回プラットフォーム選択窓表示
	function platformSelect() {
		if(!$(".platform_select_bg")[0]){
			$("h2, .subnav a, .subnav_sp option").each(function(){
				exchangeText = $(this).attr("data-PS3");
				if (exchangeText) $(this).text(exchangeText);
			});
			$("div.wrapper").before('<div class="platform_select_bg"><div class="platform_select"><p>ご覧になりたいプラットフォームを選択ください</p><ul><li class="PS3">PlayStation&reg;3</li><li class="PS4">PlayStation&reg;4</li><li class="Windows">Windows&reg;</li></ul><p>※選択後も変更できます。</p></div></div>');
			//プラットフォーム選択
			$(".platform_select ul li").click(function(){
				platformName = this.className.split(" ")[0];
				setCookie(cookieName, platformName);
				platformFilter();
				$(".platform").val(platformName);
				$('.platform_select_bg').fadeOut();
			});
		};
	};

	//プラットフォーム別表示切り替え
	function platformFilter() {
		if (platformName=='PS3') {
			$(".FLT_PS").show();
			$(".FLT_PS3").show();
			$(".FLT_PS4").hide();
			$(".FLT_Windows").hide();
		} else if (platformName=='PS4') {
			$(".FLT_PS").show();
			$(".FLT_PS3").hide();
			$(".FLT_PS4").show();
			$(".FLT_Windows").hide();
		} else if (platformName=='Windows') {
			$(".FLT_PS").hide();
			$(".FLT_PS3").hide();
			$(".FLT_PS4").hide();
			$(".FLT_Windows").show();
		}
		//プラットフォーム別タイトル切り替え
		$("h2, .subnav a, .subnav_sp option").each(function(){
			exchangeText = $(this).attr("data-"+platformName);
			if (exchangeText) $(this).text(exchangeText);
		});
	};

	//プラットフォーム再選択
	$(".platform").change(function() {
		platformName = $(this).val();
		setCookie(cookieName, platformName);
		platformFilter();
	});

	//PC版／スマホ版画像切り替え
	$(".switch img").each(function(){
		if (_ua=='sp' && $(this).attr("data-sp")) {
			$(this).attr("src",$(this).attr("data-sp"));
			$(this).parent().css("display","block");
		} else if (_ua!='sp' && $(this).attr("data-src")) {
			$(this).attr("src",$(this).attr("data-src"));
			$(this).parent().css("display","block");
		}
	});


////メニュー処理

	//初期化
	$(".slidemenu-content a.current").parent().parent().show().parent().children("p.category").addClass("open");

	//カテゴリー開閉
	$(".slidemenu-content p.category").click(function(){
		if (_ua=='sp') {
			$(this).toggleClass("open");
			$(this).next("ul").slideToggle("fast");
		} else {
			$(".slidemenu-content>ul p.category.open").removeClass("open").parent().children("ul").slideUp("fast");
			$(this).next("ul:hidden").slideDown("fast").parent().children("p.category").addClass("open");
		}
	});


////スマホ版プルダウンメニュー処理
	$("nav.subnav_sp form select").change(function(){
		location.assign($(this).val());
		return false;
	});


////ページ内リンク処理

	//ページ内アンカー
	$('a[href^=#]').click(function() {
		var speed = 400; // ミリ秒
		var href= $(this).attr("href");
		var target = $(href == "#" || href == "" ? 'html' : href);
		var position = target.offset().top;
		$('body,html').animate({scrollTop:position}, speed, 'swing');
		return false;
	});

	//ページ上部へ戻る
	$('.btn_top').hide();
 	
	$(window).scroll(function(){
		if ($(this).scrollTop() > 100) {
			$('.btn_top').fadeIn();
		} else {
			$('.btn_top').fadeOut();
		}
	});

	$(".btn_top").click(function () {
		$('html,body').animate({ scrollTop: 0 }, 'fast');
		return false;
	});


////ページ送りボタン処理

	//初期化
	if ($(".main").children().is(".subnav")) {
		var currentNum = $(".main nav.subnav ul li").index($(".main nav.subnav ul li.current"));

		//Prevボタン
		if (0<currentNum) {
			$("footer").prepend("<div class=\"btn_prev\"></div>");
			$("footer .btn_prev").click(function(){
				var PrevURL = $(".main nav.subnav ul li").eq(currentNum-1).children("a").attr("href");
				location.href = PrevURL;
			});
		}
		//Nextボタン
		if (currentNum<$(".main nav.subnav ul li").length-1) {
			$("footer").prepend("<div class=\"btn_next\"></div>");
			$("footer .btn_next").click(function(){
				var NextURL = $(".main nav.subnav ul li").eq(currentNum+1).children("a").attr("href");
				location.href = NextURL;
			});
		}

	}

});
