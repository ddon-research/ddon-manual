/*
*
* JavaScript Document manual.js
*
*/


/* ===================================================================================================
*
* NFリダイレクト
*
=================================================================================================== */
var url  = location.href;
if(isNF){
	var o = url.replace( '/manual/' , '/manual_nfb/' );
	location.href=o;
}

var dta = [];
var cookieName = "DDONmanual";
var platformName;
$(document).ready(function(){
	/* =============================================================================
	*
	* 左メニュー/ヘッダー/フッターの読み込み
	*
	===============================================================================*/
	$.ajax({
        type: 'GET',
        url: 'menu.html',
        dataType: 'html',
        async: false,
		success: function(html){
			$('#leftClm').html(html);
			
			$.ajax({
				type: 'GET',
				url: '/component/base/headerContents.html',
				dataType: 'html',
				async: false,
				success: function(html){
					var headContents = String(html).split('<!--###loadContents###-->');
					$('#headerContents').html(headContents[1]);
					setPankuzu();
					
					$.ajax({
						type: 'GET',
						url: '/component/base/footerContents.html',
						dataType: 'html',
						async: false,
						success: function(html){
							var footContents = String(html).split('<!--###loadContents###-->');
							$('#footerContents').html(footContents[1]);
							setSubmenu();
						}
					});
				}
			});
		}
    });
	
});


manualInit = function(){
	/* =============================================================================
	*
	* サイドメニューの調整
	*
	===============================================================================*/
	setSlideMenu();
	
	
	/* =============================================================================
	*
	* メニューのクリック制御
	*
	===============================================================================*/
	$('.accordion dt').click(function(){
		var dl = $(this).parent();
		if(dl.hasClass("active")){
			dl.css('height',27+'px');
		}else{
			var h = $(this).parent().data('h');
			dl.css('height',h+'px');
		}
		dl.toggleClass("active");
		return false;
	});
	
	var display = $('#leftClm').css('display');
	if(display=='none'){ $('#leftClm').css('display','block');}
	$('dl.accordion').each(function(index, element) {
		$(this).attr('data-h',$(this).height());
		if($(this).hasClass("active")){
			var h = $(this).data('h');
			 $(this).css('height',h+'px');
		}else{
			$(this).css('height',27+'px');
		}
	});
	
	/* =============================================================================
	*
	* プラットフォーム選択
	*
	===============================================================================*/
	//プラットフォーム別タイトル切り替え準備
	$(".contents h2, ._parts_leftMenu a, .platform option").each(function(){
		element = $(this);
		checkText = element.text();
		var ar = checkText.split('&');
		for(var i in ar){
			pair = ar[i];
			var splits = pair.split('=');
			var key    = splits.shift();
			var value  = splits.shift();
			element.attr("data-"+key,value);
		}
	});
	
	//プラットフォーム選択 SELECTタグの挙動
	setForm = function(){
		$('#platformList').custumSelect('',function(){
			platformName = $(".platform").val();
			setCookie(cookieName, platformName);
			platformFilter();
		});
		$('#controller_select').custmuRadio();
	}
	
	//プラットフォームのチャック実行
	platformCheck();
	//プラットフォーム確認
	function platformCheck() {
		checkPlatformName = getCookie(cookieName);
		if(!checkPlatformName){
			platformSelect();
		}else if (platformName != checkPlatformName) {
			platformName = checkPlatformName;
			$(".platform").val(platformName);
			setForm();
		}
	};
	
	//初回プラットフォーム選択窓表示
	function platformSelect(){
		if(!$(".platform_select_bg")[0]){
			$(".contents h2, ._parts_leftMenu a, .platform option").each(function(){
				exchangeText = $(this).attr("data-PS3");
				if (exchangeText) $(this).text(exchangeText);
			});
			$("div#wrap").before(
				'<div class="platform_select_bg"><div class="platform_select">'
				+ '<p>ご覧になりたいプラットフォームを選択ください</p>'
				+ '<ul><li class="PS3">PlayStation&reg;3</li><li class="PS4">PlayStation&reg;4</li><li class="Windows">Windows&reg;</li></ul>'
				+ '<p>※選択後も変更できます。</p>'
				+ '</div></div>'
			);
			//プラットフォーム選択
			$(".platform_select ul li").click(function(){
				platformName = this.className.split(" ")[0];				
				setCookie(cookieName, platformName);
				platformFilter();
				$(".platform").val(platformName);
				$('.platform_select_bg').fadeOut(function(){
					setForm();
				});
			});
		};
	};
	
	//プラットフォーム別表示切り替え
	function platformFilter() {
		
		/**
		var target  = $('#leftClm dd.FLT_PS').parent();
		var target2 = $('#spMenuLeft dd.FLT_PS').parent();
		var spFlag  = ($('#leftClm').css('display')!='none') ? 0 :1;
		
		if(spFlag){
			$('#leftClm').show();
		}
		
		if(target.height() != 27){
			target.css('height','auto');
			target.data('h',target.height());
			target.css('height',target.height()+'px');
		}else{
			target.css('height','auto');
			target.data('h',target.height());
			target.css('height','27px');
		}
		
		if(target2.height() != 27){
			target2.css('height','auto');
			target2.data('h',target2.height());
			target2.css('height',target2.height()+'px');
			trace(target2.height());
		}
		else{
			target2.css('height','auto');
			target2.data('h',target2.height());
			target2.css('height','27px');
		}
		
		if(isPS4Browser){
			
		}
		
		
		if(spFlag){
			$('#leftClm').hide();
		}
		/**/
		//プラットフォーム別タイトル切り替え
		$(".contents h2, ._parts_leftMenu a, .platform option").each(function(){
			exchangeText = $(this).attr("data-"+platformName);
			if (exchangeText){
				$(this).text(exchangeText);
				$('#pankuzu li:last-child').html(exchangeText);
			};
		});
		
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
	};
	
	//プラットフォーム再選択
	if(isiOS) {
		$('.platform').bind('blur', function(){
			platformName = $('.platform').val()[0];
		});
	}
	else if(isDroid){
		$('.platform').bind('change', function(){
			platformName = $(this).val();
			setCookie(cookieName, platformName);
			platformFilter();
		});
	}
	
	/* =============================================================================
	*
	* グローバルメニューの制御
	*
	===============================================================================*/
	setGlobalNavi();
	
	/* =============================================================================
	*
	* メニューアクティブ
	*
	===============================================================================*/
	tool.setGlobalActive('manual');
	
	/* =============================================================================
	*
	* PC版／スマホ版画像切り替え
	*
	===============================================================================*/
	$(".switch img").each(function(){
		if (isSP && $(this).attr("data-sp")) {
			$(this).attr("src",$(this).attr("data-sp"));
			$(this).parent().css("display","block");
		} else if (!isSP && $(this).attr("data-src")) {
			$(this).attr("src",$(this).attr("data-src"));
			$(this).parent().css("display","block");
		}
	});
	
	
	platformFilter();
}

setManualSubmenu = function(arr){
	
	/* =============================================================================
	*
	* 左メニューのアクティブ設定
	*
	===============================================================================*/
	var url = window.location.href;
	
	if(url.indexOf('?')!=-1){
		url = url.split('?')[0];
	}
	
	fileName = url.match(".+/(.+?)([\?#;].*)?$")[1];
	
	/* index時の処理 */	
	if(fileName=='index.html' || fileName=='manual/'){
		fileName = 'index.html';
		$('.start a').addClass('active');
		$('#left-nav dl:nth-child(2)').addClass('active');
		manualInit();
		return false;
	}
	
	var elm = '';
	for(var i in arr){
		var ac='';
		if(arr[i][0]==fileName){ac='active'}
		elm += '<li><a href="'+ arr[i][0] +'"class="'+ ac +'">'+ arr[i][1] +'</a></li>';
	}
	/* エレメントの挿入 */
	$('._parts_leftMenu dd a[href $="'+ arr[0][0] +'"]').parent().find('.submenu').html(elm);
	$('._parts_leftMenu dd a[href $="'+ arr[0][0] +'"]').parent().addClass('active');
	/* アクティブなサブメニューの親のheight調整 */
	$('._parts_leftMenu li a[href $="'+ fileName +'"]').parent().parent().css({'height':'auto','padding':'4px 0 7px'});
	/* アクティブなサブメニューの親（中カテゴリー)アクティブ設定*/
	try{$('._parts_leftMenu li a[href $="'+ fileName +'"]').parent().parent().parent().find('a')[0].className = 'active';}
	catch(e){
		$('._parts_leftMenu a[href $="'+ fileName +'"]')[0].className = 'active';
		$('#howto').addClass('active');
		$('#howto').css({'height':'auto','padding':'4px 0 7px'});
	}
	try{$('#spMenu li a[href $="'+ fileName +'"]').parent().parent().parent().find('a')[0].className = 'active';}catch(e){}
	//大カテゴリーアクティブ設定
	$('._parts_leftMenu li a[href $="'+ fileName +'"]').parent().parent().parent().parent().addClass('active');
	$('#spMenuLeft').find('a[href $="'+ fileName +'"]').addClass('active');
	
	/* =============================================================================
	*
	* ページ送りボタン処理
	*
	===============================================================================*/
	var currentNum = $('#leftClm ._parts_leftMenu dl.active dd.active .submenu a').index($('#leftClm ._parts_leftMenu dl.active dd.active .submenu a[href $="'+ fileName +'"]'));
	var activeMenuList = $('#leftClm ._parts_leftMenu dl.active dd.active .submenu a');
	/* サブメニューが1 or 0 の場合next prev 共にhide */
	if($('#leftClm ._parts_leftMenu dl.active dd.active .submenu a').length <= 1){
		$('._parts_informationListFooter .prevBtn').hide();
		$('._parts_informationListFooter .nextBtn').hide();
	}
	if(currentNum==0){$('._parts_informationListFooter .prevBtn').hide();}
	else if(currentNum==activeMenuList.length-1){$('._parts_informationListFooter .nextBtn').hide();}
	if(activeMenuList[currentNum - 1]){$('._parts_informationListFooter .prevBtn a').attr('href',activeMenuList[currentNum - 1].href);}
	if(activeMenuList[currentNum + 1]){$('._parts_informationListFooter .nextBtn a').attr('href',activeMenuList[currentNum + 1].href);}
	
	manualInit();
}

/* ===================================================================================================
* RADIO
=================================================================================================== */
$.fn.custmuRadio = function(callback){
	var my = this;
	var myRadio = $(this);
	var cookieName = 'DDONdevice';
	changeRadio = function(val){
		switch(val){
			case 'pad':
				myRadio.removeClass();
				myRadio.addClass('left');
				$('.FLT_PAD').show();
				$('.FLT_KEYBOARD').hide();
				setCookie(cookieName, 'pad');
				break;
			case 'keyboard':
				myRadio.removeClass();
				myRadio.addClass('right');
				$('.FLT_PAD').hide();
				$('.FLT_KEYBOARD').show();
				setCookie(cookieName, 'keyboard');
				break;
		}
	}
	
	$(this).find('a').click(function(){
		changeRadio($(this)[0].attributes[0].value);
		return false;
	});
	/* ================初期設定============== */
	var n = getCookie(cookieName);
	n = (n) ? n : 'pad';
	changeRadio(n);
	/* ====================================== */
	my.myChange = callback;
}

/* ===================================================================================================
* 検索submit
=================================================================================================== */
var submitIndex = function(target){
	target.closest("form").submit();
}


